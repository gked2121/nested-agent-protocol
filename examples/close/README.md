# Empty launch and month-end review

Local research exercise using synthetic integer cents. Use Node 22.15+ from the repository root. Run `npm ci`, `npx playwright install chromium`, then `npm run pilot`. The harness starts disposable loopback processes and writes examples/close/results.json. The [recorded run](evidence/results.json) stays unchanged. Never attach real data. Source adapted from the MIT Nested Agent Protocol example.

## Scenario and policy assumptions

A fictional register exceeds a ledger by $15. A verified adjustment for the same batch explains the difference. The fixture treats that explanation as sufficient to proceed. An actual controller must define what counts as reconciled. No posting, payroll change, payment or live delivery occurs.

The host can open the workspace. Only the simulated Payroll role reads the three fixtures on Reconcile. An authorized reviewer must preview and explicitly confirm the exact status and Accounting destination. A test process flag stands in for company approval. No automatic disclosure. The sink is a local event read by a simulated Accounting checklist. It advances only for the approved ready status. The waiting status holds for Finance. Missing or malformed results hold. No result goes to an outer model.

## Results

Five alternating pairs in local Chromium, each using a new page and process. Both paths matched the expected answer and release on all five runs. Four additional nested scenarios exercised Accounting and unknown actors, cancellation with wrong recipient, modified status and added text, and disabled disclosure. Replays after successful release were denied. Every launch had zero instrumented fixture reads. Unauthorized actors read zero fixtures. The first run preceded the explicit simulated checklist assertion. Keep its timings separate.

| Median per completed scripted task, final run | Nested | Standalone |
|---|---:|---:|
| Navigation to empty workspace, ms | 72 | 24 |
| Navigation through answer, ms | 131 | 125 |
| Navigation through approval, ms | 175 | 169 |
| Fixture bytes read | 144 | 144 |
| Browser HTTP request and response body bytes | 9,901 | 5,695 |
| Panel to parent serialized message bytes | 1,634 | 0 |
| Accounting payload bytes | 36 | 36 |

Timers include automated UI interactions and exclude server startup, identity checks and human judgment. Byte counts include HTML in HTTP, exclude headers, transport framing and MCP stdio, and overlap across layers. Do not add columns or layers. Selected fixture markers were absent in captured nested HTTP bodies and panel-to-parent messages. Standalone responses naturally contain the answer. A trusted display host remains necessary.

## Limits and next experiment

This is a deterministic, single-session policy simulation with process-level role flags. There is no production identity, multi-user isolation, genuine employee presence check, model inference or authenticated Accounting inbox. A scripted approval can be forged by anyone controlling the test session. The real Desktop prototype still preloads records. The pilot used a different MCP host simulator and a direct standalone endpoint. No claim about Claude, model context, secure delivery, efficiency or savings follows.

Before rollout, test independently authenticated reviewers and recipients, revoked grants, missing and conflicting evidence, repeated probes and changed records between preview and approval. With the same realistic task mix randomize interface order. Measure actual reviewer minutes, errors, retries, infrastructure, inference and allocated seat costs including failures. Divide total spend and labor by correctly completed tasks. Reviewer time and cost remain unmeasured.
