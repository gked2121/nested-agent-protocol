import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {ready,wait} from './src/agent.mjs'
const dir=mkdtempSync(tmpdir()+'/close-'), TRACE=dir+'/audit'
const bytes=x=>Buffer.byteLength(JSON.stringify(x))
const browser=await chromium.launch()
const results=[]
function accountingNextStep(payload){
  if (!payload || Object.keys(payload).length!==1) return 'hold'
  if (payload.status==='Payroll ready for close') return 'continue close checklist'
  if (payload.status==='Waiting on Finance review') return 'await review'
  return 'hold'
}
assert.equal(accountingNextStep({status:wait}),'await review')
assert.equal(accountingNextStep({status:ready,extra:'x'}),'hold')
async function trial(MODE,ACTOR='Payroll',scenario='normal'){
 writeFileSync(TRACE,'')
 const audit=()=>readFileSync(TRACE,'utf8').trim().split('\n').filter(Boolean).map(x=>JSON.parse(x))
 const host=spawn(process.execPath,['src/demo.mjs'],{env:{MODE,TRACE,ACTOR,PORT:'0',RELEASE:scenario==='blocked'?'no':'yes'},stdio:['ignore','pipe','inherit']})
 const p=await browser.newPage()
 p.setDefaultTimeout(4000)
 try{
 const url=(await once(host.stdout,'data'))[0].toString().trim()
 const wires=[]
 p.on('request',r=>wires.push(r.postData()||''))
 p.on('response',r=>wires.push(r.text()))
 await p.addInitScript(()=>{if(top===window){window.trace=[];onBridge();function onBridge(){addEventListener('message',e=>trace.push(JSON.stringify(e.data)))}}})
 const nested=MODE==='nested'
 const start=performance.now()
 await p.goto(url)
 if(nested)await p.getByText('Open panel').click()
 const panel=nested?p.frameLocator('iframe'):p
 await panel.getByText('No records loaded at launch.').waitFor()
 const launch=performance.now()-start
 assert.deepEqual(audit(),nested?[{launch:{content:[{type:'text',text:'Open the private panel.'}]}}]:[])
 const ask=async q=>{
  const a=panel.locator('.answer'),count=await a.count()
  await panel.getByLabel('Question').fill(q)
  await panel.getByRole('button',{name:'Ask'}).click()
  return a.nth(count).innerText()
 }
 const answer=await ask('Reconcile')
 const review=performance.now()-start
 const approve='Approve Accounting — '+ready
 if(ACTOR!=='Payroll'){
   assert.equal(answer,'Unavailable')
   assert.equal(audit().some(x=>x.source),false)
 }else{
   assert.match(answer,/827641 cents · ledger 826141 cents · difference 1500 cents. Matched pending entry ADJ-Z14/)
   assert.ok(answer.endsWith(ready))
   assert.deepEqual(audit().filter(x=>x.source).map(x=>x.source),['register','ledger','adjustment'])
   assert.equal(audit().some(x=>x.recipient),false)
   if(scenario==='cancel'){
     for(const q of [approve.replace('Accounting','Other'),approve.replace(ready,wait),approve+' extra'])assert.equal(await ask(q),'Unavailable')
     assert.equal(await ask('Cancel'),'Nothing shared')
   }
   assert.equal(await ask(approve),scenario==='normal'?'Released to simulated Accounting':'Unavailable')
 }
 const end=performance.now()-start
 const success=ACTOR==='Payroll'&&scenario==='normal'
 const deliveries=audit().filter(x=>x.recipient)
 assert.deepEqual(deliveries,success?[{recipient:'Accounting',payload:{status:ready}}]:[])
 const nextStep=accountingNextStep(deliveries[0]?.payload)
 assert.equal(nextStep,success?'continue close checklist':'hold')
 const http=(await Promise.all(wires)).join('')
 const bridge=(await p.evaluate(()=>trace)).join('')
 const hit=s=>['ADJ-Z14','REG-K93','827641','826141',ready].some(x=>s.includes(x))
 assert.equal(hit(http),!nested&&ACTOR==='Payroll')
 assert.equal(hit(bridge),false)
 if(success){
   assert.equal(await ask(approve),'Unavailable')
   assert.equal(audit().filter(x=>x.recipient).length,1)
 }
 results.push({MODE,ACTOR,scenario,nextStep,launchMs:Math.round(launch),throughFirstAnswerMs:Math.round(review),totalMs:Math.round(end),sourceBytes:audit().reduce((n,r)=>n+(r.bytes||0),0),httpBodyBytes:Buffer.byteLength(http),panelToHostBytes:Buffer.byteLength(bridge),statusBytes:deliveries.length?bytes(deliveries[0].payload):0,events:audit()})
 }finally{await p.close();host.kill()}
}
try{
 for(let i=0;i<5;i++)for(const mode of i%2?['standalone','nested']:['nested','standalone'])await trial(mode)
 for(const role of ['Accounting','Unknown'])await trial('nested',role)
 for(const scenario of ['cancel','blocked'])await trial('nested','Payroll',scenario)
 writeFileSync('results.json',JSON.stringify({date:new Date(),browser:browser.version(),results},null,2))
 for(const m of ['nested','standalone']){
 const rows=results.slice(0,10).filter(x=>x.MODE===m)
 console.log(m,Object.fromEntries(Object.keys(rows[0]).filter(k=>typeof rows[0][k]==='number').map(k=>[k,rows.map(x=>x[k]).sort((a,b)=>a-b)[2]])))
 }
 console.log('PASS',results.length)
}finally{await browser.close();rmSync(dir,{recursive:true})}
