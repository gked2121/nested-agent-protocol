# Verification recipe

Use a fresh process. Run npm test and npm run test:browser. The browser test starts its own loopback host on an ephemeral port. Chromium runs the actual view and the host uses an SDK client over stdio.

1. Put a unique synthetic marker in the panel question. Verify the correct first answer and a second answer that needs the first selection. Change the plant and verify the visit changes.
2. Inspect host message events and loopback HTTP bodies for the marker and expected answer strings. Do not store real transcripts. A passing detector must recognize an intentional marked parent message in the disposable test.
3. Reset and ask the follow-up again. There should be no prior selection. Close the panel and verify the frame is removed.
4. Have a second host implement the protocol without importing the demo host. Run the same cases. Record host and protocol versions, unexpected fields and unsupported capabilities.

## Extra production acceptance cases

Revoke access during retrieval, change the workspace, expire a token, tamper with ciphertext, replay a previous request, disable the private processor and block embedding. Test two users concurrently. Confirm that every result goes to its original authorized session or is withheld. Separately inspect provider telemetry, logs, caches and model-context updates, with a positive control for each channel. Record inaccessible channels as unknown.

The supplied tests check literal marker matches. They cannot rule out paraphrases, alternate encodings, side channels, privileged capture or unobserved provider behavior. They make no cost or throughput claim.
