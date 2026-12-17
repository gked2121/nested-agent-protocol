# Security boundary

Use fictional records only. Do not expose the demo server to a network. The example allows any local client that can speak its protocol to request synthetic answers. It implements neither human login nor tenant isolation. App-only tool visibility is a presentation rule. An independent client can call the tools directly.

The intended property is narrow. An honest bridge can relay an encrypted question and reply without receiving their plaintext in the normal tool payloads. The host supplies code and the public key, controls the display, and can observe timing and message lengths. A hostile host can substitute a key, inspect input, change the UI or capture output. Use a separate trusted surface if the host cannot be trusted.

The demo has no replay cache, independently authenticated key distribution, remote attestation, production audit system or protection against a compromised device. The browser's memory, crash dumps, clipboard, accessibility tools and extensions remain outside the claim. Never place real secrets in this demo.

Report issues privately through the repository's security reporting facility if enabled. Otherwise contact a maintainer privately before sharing sensitive details. Use synthetic reproductions only.
