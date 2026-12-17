import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { fileURLToPath } from 'node:url'

export async function connect(deny = false) {
  const client = new Client({name:'example-host',version:'0.1.0'})
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('./server.mjs', import.meta.url))],
    env: {TRACE:process.env.TRACE,ACTOR:process.env.ACTOR,RELEASE:process.env.RELEASE,NAP_DENY: deny ? '1' : '0'}
  })
  await client.connect(transport)
  return client
}
