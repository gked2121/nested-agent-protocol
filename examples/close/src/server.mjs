import { readFileSync } from 'node:fs'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server'
import { z } from 'zod'
import { decide } from './policy.mjs'
import { envelope, makeRelay } from './relay.mjs'

const uri = 'ui://nested-agent/relay-v1.html'
const mcp = new McpServer({ name: 'payroll-example', version: '0.1.0' })
const enabled = () => decide({
  grants: process.env.NAP_DENY === '1' ? [] : ['panel:launch'],
  sources: ['restricted'], combined: 'restricted', localReady: true
}) === 'launch'
const relay = await makeRelay(enabled)
const text = value => ({ content: [{ type: 'text', text: value }] })
const denied = () => ({ ...text('Unavailable.'), isError: true })
const annotations = { readOnlyHint: true, openWorldHint: false, destructiveHint: false }

registerAppTool(mcp, 'open_private_chat', {
  title: 'Open payroll assistant',
  description: 'Open the private demo panel. Ask questions inside the panel.',
  inputSchema: z.strictObject({}), annotations, _meta: { ui: { resourceUri: uri } }
}, async () => enabled() ? text('Open the private panel.') : denied())

// App visibility helps supporting hosts filter their tool catalog. It is not authentication.
for (const [name, schema, handle] of [
  ['panel_key', z.strictObject({}), () => relay.publicKey],
  ['panel_turn', envelope, args => relay.turn(args)]
]) {
  registerAppTool(mcp, name, {
    inputSchema: schema, annotations, _meta: { ui: { visibility: ['app'] } }
  }, async args => {
    try {
      if (!enabled()) return denied()
      return text(JSON.stringify(await handle(args)))
    } catch { return denied() }
  })
}

registerAppResource(mcp, 'Payroll', uri, {}, async () => {
  if (!enabled()) throw Error('Unavailable.')
  return { contents: [{
    uri, mimeType: RESOURCE_MIME_TYPE,
    text: readFileSync(new URL('./panel.html', import.meta.url), 'utf8'),
    _meta: { ui: { csp: { connectDomains: [], resourceDomains: [] } } }
  }] }
})
await mcp.connect(new StdioServerTransport())
