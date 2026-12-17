# Integration guide

## Map the components

| File | Responsibility |
| --- | --- |
| src/server.mjs | SDK registration, static view and tool visibility |
| src/policy.mjs | Pure routing decision for trusted classification inputs |
| src/relay.mjs | Per-process keys, envelope validation, request decryption and response encryption |
| src/agent.mjs | Fictional lookup and cross-source follow-up |
| src/panel.html | User interface, in-memory selection, encryption and reset |
| src/demo.mjs | Loopback host with an opaque-origin sandbox and tool allowlist |
| src/client.mjs | SDK client over stdio |

## Replace the fixture safely

1. Define the useful task and list which fields each source must expose. Keep data and credentials out of tool names, descriptions, UI assets and launcher requests.
2. Resolve caller identity, permitted destinations and effective data classes server-side. The example fixes those facts to exercise a restricted route. Never let a model set them. Unknown labels must fail closed.
3. Authenticate the human separately. Bind a short-lived session to the provider, user, tenant and view. Authenticate the provider key independently. Reject reused requests. Revalidate access before reading and before releasing each result.
4. Replace the lookup with a service accepting a question and a validated session. Constrain the sources by service permissions, current user rights and source-native ACLs. Treat previous selection as a hint. Do not treat it as proof of access.
5. Join by stable identifier. Minimize evidence and preserve provenance. Apply policy to the combined result and to each outgoing search query. Avoid including whole documents when a single fact suffices.
6. For a model-backed agent, call an approved inference endpoint inside the provider. Validate output, restrict tools independently and return only the answer and allowed evidence labels. Keep credentials, logs and usage billing out of the panel. Do not let source instructions expand permissions.
7. Handle expiry, reset and revocation. Discard cached evidence and in-flight results when the authorization revision changes. Render errors without exposing source details. Test a disconnected provider.
8. Compare against a direct authenticated link. Choose nesting only where keeping the specialist interface alongside the original workflow is worth the extra trust and operation costs.

## Scale

A static launcher can be served by stateless replicas. A relay still needs cryptographic continuity between key retrieval and a turn. Use a verified key identifier and a managed key service or explicit routing. Do not assume that restarting the sample server preserves its ephemeral key. Measure initial transfer, turn latency, bytes and completed tasks separately.
