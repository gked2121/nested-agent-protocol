import { createServer } from 'node:http'
import { connect } from './client.mjs'

import {readFileSync} from 'node:fs'
import {reply,audit} from './agent.mjs'
const standalone=process.env.MODE==='standalone'
const client = standalone?null:await connect(process.env.NAP_DENY === '1')
const launch = standalone?null:(await client.listTools()).tools.find(tool => tool.name === 'open_private_chat')
const uri = launch?._meta?.ui?.resourceUri
if (!standalone && uri !== 'ui://nested-agent/relay-v1.html') throw Error('Unsupported profile')
const page = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Example host</title>
<style>body{max-width:720px;margin:5vh auto;padding:12px;font:17px/1.55 system-ui;color:#172834}
button{background:#173a49;color:white;font:inherit;border:0;padding:10px 18px;border-radius:9px;cursor:pointer}
iframe{width:100%;height:490px;border:1px solid #cad7da;border-radius:12px;margin-top:16px}</style>
<h1>Example host</h1><p>Open the synthetic month-end review.</p>
<button>Open panel</button> <span role="status"></span>
<script>
const button = document.querySelector('button')
const status = document.querySelector('span')
let frame
button.onclick = () => {
  if (frame) {
    frame.remove()
    frame = null
    button.textContent = 'Open panel'
    status.textContent = 'Closed'
    return
  }
  frame = document.createElement('iframe')
  frame.title = 'Private demo'
  frame.sandbox = 'allow-scripts'
  frame.src = '/panel'
  document.body.append(frame)
  button.textContent = 'Close panel'
  status.textContent = 'Opening…'
}
onmessage = async event => {
  if (!frame || event.source !== frame.contentWindow || event.origin !== 'null') return
  const {id,method,params} = event.data
  if (!Number.isInteger(id)) return
  const answer = result => event.source.postMessage({jsonrpc:'2.0',id,result}, '*')
  if (method === 'ui/initialize') {
    status.textContent = 'Panel connected'
    answer({protocolVersion:'2026-01-26',hostInfo:{name:'example',version:'0.1.0'},hostCapabilities:{}})
  } else if (method === 'tools/call' && ['panel_key','panel_turn'].includes(params.name)) {
    try {
      const r = await fetch('/call',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)})
      if (!r.ok) throw Error()
      answer(await r.json())
    } catch { answer({isError:true}) }
  }
}
</script>`
const port = Number(process.env.PORT ?? 4317)
const server = createServer(async (req,res) => {
  const host = '127.0.0.1:' + server.address().port
  const end = (code, body, type='text/plain') => {
    res.writeHead(code, {'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
      'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'"})
    res.end(body)
  }
  try {
    if (req.headers.host !== host) throw Error()
    if (req.method === 'GET' && req.url === '/') return end(200,standalone?readFileSync(new URL('./panel.html',import.meta.url),'utf8'):page,'text/html')
    if (req.method === 'GET' && req.url === '/panel') {
      const result = await client.callTool({name:launch.name,arguments:{}})
      if (result.isError) throw Error()
      audit({launch:result})
      const resource = await client.readResource({uri})
      return end(200, resource.contents[0].text, 'text/html')
    }
    if (req.url !== '/call' || req.method !== 'POST' || req.headers.origin !== 'http://' + host ||
        req.headers['content-type'] !== 'application/json') throw Error()
    let raw = ''
    for await (const part of req) {
      raw += part
      if (raw.length > 8192) throw Error()
    }
    if(standalone)return end(200,JSON.stringify(reply(JSON.parse(raw))),'application/json')
    const {name,arguments:args} = JSON.parse(raw)
    if (!['panel_key','panel_turn'].includes(name)) throw Error()
    const result = await client.callTool({name,arguments:args})
    if (result.isError) throw Error()
    end(200,JSON.stringify(result),'application/json')
  } catch { end(403,'Unavailable.') }
})
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
for (const signal of ['SIGINT','SIGTERM']) process.once(signal,async()=>{
  server.close()
  server.closeAllConnections()
  await client?.close()
})
