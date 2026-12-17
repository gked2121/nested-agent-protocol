# Nested Agent Protocol

A working draft and runnable reference for opening a second conversation in an MCP App. The outer model can launch a view. The person asks follow-up questions in that view, and the provider returns answers directly to the person.

This repository implements the relay profile using fictional greenhouse data. The deterministic assistant joins two sources without a model download, credentials, or a paid service. Use the example to test the protocol before attaching a model.

## Can another team act without seeing the records?

The [month-end experiment](examples/close) compares an empty nested panel with a standalone app. Both reconcile synthetic records. A separate simulated approval can send one status to an Accounting checklist. No private answer returns to the outer model. See the [recorded trials](examples/close/evidence/results.json). Run `npm run pilot` after installing dependencies and Playwright Chromium.

## Run locally

Use Node.js 22.15 or later with npm.

```sh
npm ci
npm run demo
```

Open the loopback URL printed by the demo, normally http://127.0.0.1:4317. Select **Open panel**, then ask “Where is the basil?” followed by “When is the next visit?” The second question uses the selected bed to find a matching visit. Try mint to exercise the distractor. Reset the panel and ask for the next visit again. The assistant should now request a selection. Stop the demo with Ctrl+C.

The demo is a minimal browser host. It launches a real MCP server as a child process over stdio. The host simulates the outer assistant's decision to launch. No frontier model is involved.

```mermaid
sequenceDiagram
  participant H as Host
  participant V as Sandboxed view
  participant S as Local provider
  H->>S: List tools and launch with empty arguments
  S-->>H: Static instruction
  H->>S: Read UI resource
  S-->>H: Static panel
  H->>V: Render panel
  V->>H: Ask for public key
  H->>S: panel_key
  S-->>H: Public JWK
  H-->>V: Public JWK
  V->>H: Encrypted question and selection
  H->>S: panel_turn
  S-->>H: Encrypted answer
  H-->>V: Encrypted answer
  V->>V: Decrypt and display
```

## Connect a compatible host

Use an MCP Apps client that respects app-only tool visibility, supports sandboxed scripts and Web Crypto, and forwards app tool calls. Run `node -p "process.execPath"` and `node -p "require('node:path').resolve('src/server.mjs')"` to get absolute paths. Add the following server entry to your client's existing configuration, replacing both paths.

```json
{
  "mcpServers": {
    "garden": {
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/src/server.mjs"]
    }
  }
}
```

Reload the connector and ask it to open the garden assistant using `open_private_chat` with no arguments. Enter questions only inside the panel. Stop if the host shows the app-only tools to the outer model. The browser harness is the tested host for this example. Other clients require independent verification.

## Verify

```sh
npm test
npx playwright install chromium
npm run test:browser
```

The tests check policy outcomes, discovery, strict inputs, denied resources, a malformed envelope, a two-source answer, a positive detection control, reset, and close. See [the test method](docs/testing.md) for limits. To test denial manually, set `NAP_DENY=1` before starting the demo. The panel should return an unavailable response.

## Build your own

Read [the draft](docs/protocol.md), [the implementation guide](docs/implementation.md) and [security boundaries](SECURITY.md). Replace the synthetic implementation in `src/agent.mjs` only after adding real identity, source permissions, log controls and authenticated session binding. The sample is deliberately read-only and intended for non-sensitive data.

MIT licensed. This is an independent proposal built on [MCP Apps](https://apps.extensions.modelcontextprotocol.io/api/documents/overview.html).
