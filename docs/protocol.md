# Launch and relay profile, draft 0.1

## Scope

The host initiates a user-facing conversation. The provider may select its own tools, model, policies and context. The outer agent receives no automatic transcript or answer. The terms MUST, SHOULD and MAY describe proposed interoperability requirements. The sample demonstrates the wire and user experience with synthetic data. It does not satisfy production identity or revocation requirements.

## Discovery and launch

1. Resolve the provider from a trusted configuration. Verify its identity before loading code. Discover tools with MCP tools/list. Expose only model-visible tools to the model. An app-only tool MUST be absent from model discovery.
2. Identify `open_private_chat` with an object schema containing no properties and `additionalProperties: false`. Its metadata includes `_meta.ui.resourceUri`. This example accepts only `ui://nested-agent/relay-v1.html`. Bind the URI to the provider. Never accept a model-selected URL.
3. Invoke the tool with an empty object. The server MUST check launch permission. It MUST reject extra fields without logging confidential arguments. A launch does not grant read permission.
4. On success use resources/read with the discovered URI. Serve static HTML with the MIME type `text/html;profile=mcp-app`. Use a sandbox with scripts, no same-origin access to the host and no unrestricted network. Never put user content or credentials in the resource.
5. On a denial, unsupported profile, failed integrity check or untrusted origin, stop. A separately verified link MAY be offered according to local policy. Never ask the user to paste protected data into the outer composer.

Example success and denial are alternative results.

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"open_private_chat","arguments":{}}}
```

```json
{"jsonrpc":"2.0","id":1,"result":{"content":[{"type":"text","text":"Open the private panel."}]}}
```

```json
{"jsonrpc":"2.0","id":1,"result":{"isError":true,"content":[{"type":"text","text":"Unavailable."}]}}
```

## Relay v1

The MCP App initializes through ui/initialize and ui/notifications/initialized. The host SHOULD avoid content-dependent sizing. The view sends tools/call to the host bridge. Each of these tools has app-only visibility.

| Tool | Arguments | Successful first text block |
| --- | --- | --- |
| panel_key | Empty object | Serialized public RSA JWK |
| panel_turn | wrapped, nonce, ciphertext | Serialized object with nonce and ciphertext |

The view generates a new 256-bit AES key and a fresh 96-bit nonce per request. Encrypt the UTF-8 JSON body with AES-GCM, 128-bit tag appended to ciphertext, no additional authenticated data. Wrap the raw AES bytes with RSA-OAEP, SHA-256, 2048-bit RSA minimum and an empty label. Encode each binary field using padded standard Base64. The provider encrypts its response with the same one-use key and a different fresh nonce. Discard the key after the exchange. Reject integrity failures. Never send plaintext as fallback.

The sample request contains question and an optional previous selection. The response contains text, optional previous and source labels. Those application fields are not normative. The example limits questions to 400 characters and serializes requests. Production use requires authenticated keys, session and audience binding, expiry and anti-replay state. This sample key exchange assumes an honest relay.

## Direct v1

A provider-managed view MAY use direct authenticated calls instead of the relay. Reserve `ui://nested-agent/direct-v1.html` for this alternative. Verify frame ancestors, requester origin and identity on each turn. Permit only configured service origins and never pass provider credentials through the host bridge. The direct profile is a design alternative and is not implemented here.

## Return and teardown

No automatic text export through tool results, diagnostics, titles, model-context updates or notifications. No silent provider fallback. Closing or resetting MUST discard application history and prevent late results from repopulating the view. Production providers must expire sessions and cancel pending work. A deployment that permits export needs separate rules and consent outside this profile.

### Optional disclosure experiment

The default is no return. A deployment that needs a handoff should authorize launch, record access and disclosure independently. Select the approved task and destination before retrieval. Unknown authorities, destinations or classifications must stop the operation. An outer message already submitted cannot be recalled by this protocol.

A separate disclosure policy should bind the task, authorized reviewer, exact recipient, permitted status and current evidence version. Display the exact payload and recipient before approval. Recheck permissions at delivery and reject changed, cancelled, stale or repeated releases. Limit repeated queries that could reveal a threshold. If no status is safe, finish privately. Never depend on a generative redaction step to enforce this boundary.

The [synthetic pilot](../examples/close) exercises a subset using a process flag and an in-memory decision. It has no authenticated recipient or proof of reviewer presence. Its local event sink does not add a return channel to the MCP profile.
