import {readFileSync,appendFileSync} from 'node:fs'
export const audit = event => appendFileSync(process.env.TRACE,JSON.stringify(event)+'\n')
function read(source){
  const bytes=readFileSync(new URL('../fixtures/'+source+'.json',import.meta.url))
  audit({source,bytes:bytes.length})
  return JSON.parse(bytes)
}
export const ready='Payroll ready for close', wait='Waiting on Finance review'
let pending, sent=false
export function reply({question}){
  const deny={text:'Unavailable',sources:[]}
  if(process.env.ACTOR!=='Payroll'||sent)return deny
  if(question==='Reconcile'){
    const register=read('register'),ledger=read('ledger')
    const delta=register.total-ledger.posted
    const adj=delta?read('adjustment'):null
    const matched=register.batch===ledger.batch && (!delta|| (adj.verified===true&&adj.batch===register.batch&&adj.pending===delta))
    pending=matched?ready:wait
    return {text:'Batch '+register.batch+' · register '+register.total+' cents · ledger '+ledger.posted+' cents · difference '+delta+' cents. '+(matched&&adj?'Matched pending entry '+adj.reference+'. ':'')+'Preview for Accounting only — '+pending,sources:['Register','Ledger',...(adj?['Adjustment']:[])]}
  }
  if(question==='Cancel'){pending=undefined;return {text:'Nothing shared',sources:[]}}
  if(!pending||question!=='Approve Accounting — '+pending||process.env.RELEASE!=='yes')return deny
  audit({recipient:'Accounting',payload:{status:pending}})
  sent=true
  return {text:'Released to simulated Accounting',sources:[]}
}
