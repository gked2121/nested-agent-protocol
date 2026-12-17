import { test } from 'node:test'
import assert from 'node:assert/strict'
import { connect } from '../src/client.mjs'
import { decide } from '../src/policy.mjs'
import { reply } from '../src/agent.mjs'

const facts = {grants:['panel:launch','public:read'],sources:['public'],combined:'public',localReady:true}
for (const [title, extra, expected] of [
  ['public guide',{},'allow'],
  ['mixed inputs',{sources:['public','restricted']},'launch'],
  ['sensitive combination',{combined:'restricted'},'launch'],
  ['unlabeled source',{sources:['unknown']},'deny'],
  ['no data classification',{combined:null},'deny'],
  ['no eligible provider',{combined:'restricted',localReady:false},'deny'],
  ['no authorization',{grants:[]},'deny']
]) test(title,()=>assert.equal(decide({...facts,...extra}),expected))

test('two sources and a distractor',()=>{
  const result = reply({question:'Where is mint?'})
  assert.equal(reply({question:'Next visit?',previous:result.previous}).text,'Mint is scheduled for Thursday at 14:00.')
})

test('only the launcher is model-visible and it returns static text',async t=>{
  const c=await connect()
  t.after(()=>c.close())
  const {tools}=await c.listTools()
  const visible=tools.filter(tool=>!tool._meta?.ui?.visibility || tool._meta.ui.visibility.includes('model'))
  assert.deepEqual(visible.map(t=>t.name),['open_private_chat'])
  const ok = await c.callTool({name:'open_private_chat',arguments:{}})
  assert.deepEqual(ok.content,[{type:'text',text:'Open the private panel.'}])
  assert.equal((await c.callTool({name:'open_private_chat',arguments:{question:'bad'}})).isError,true)
  const {contents}=await c.readResource({uri:visible[0]._meta.ui.resourceUri})
  assert.match(contents[0].mimeType,/profile=mcp-app/)
  assert.doesNotMatch(contents[0].text,/H-42|M-19|Tuesday at 09:00|ui\/update-model-context/)
  const invalid=await c.callTool({name:'panel_turn',arguments:{wrapped:'AAAA',nonce:'AAAAAAAAAAAAAAAA',ciphertext:'AAAA'}})
  assert.equal(invalid.isError,true)
})
test('deny gates both launcher and resource',async t=>{
  const c=await connect(true)
  t.after(()=>c.close())
  const r=await c.callTool({name:'open_private_chat',arguments:{}})
  assert.equal(r.isError,true)
  await assert.rejects(c.readResource({uri:'ui://nested-agent/relay-v1.html'}))
})
