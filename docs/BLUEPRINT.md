# TRACEBACK · Architecture and decision contract

Design v1.0 · 25 December 2026 · proposed behavior

## 1. Product boundary

The operator is a developer on call for an AI purchasing workflow. A timeout is ambiguous. A retry counter measures effort, while a supplier receipt measures business effects. The investigation should end with a specific, replayable finding or an explicit statement that the evidence is insufficient.

One synthetic order line, one currency, one supplier simulator and a single approved revision per attempt. No real purchase, payment, customer data, automatic remediation in production or general-purpose tool execution. The model can propose a tool. Only a deterministic policy can authorize a write. The investigator has read-only access.

## 2. Components

Proposed stack: Python 3.11+, FastAPI, SQLite, Sentry Python SDK, a tool-capable model with native token accounting, and a browser UI built with TypeScript. Select an available local model after the instrumentation smoke test. A paid fallback is outside the plan.

~~~mermaid
flowchart LR
  U[Operator] --> A[Agent planner]
  A --> G[Policy and tool gateway]
  G --> J[(Durable attempt journal)]
  G --> F[Transport fault fixture]
  F --> P[Simulated supplier]
  P --> R[(Independent receipts)]
  A -. model spans .-> S[Sentry]
  G -. tool spans .-> S
  J --> I[TRACEBACK investigator]
  R --> I
  I --> V[Read-only investigation view]
  V -. trace link .-> S
~~~

| Proposed area | Owns | Must never do |
| --- | --- | --- |
| agent | choose submit, inspect or ask for help | generate approval, keys or success facts |
| policy | validate scope, revision, payload and retry budget | trust prose as a receipt |
| journal | durable intent, attempt and outcome history | assume a network timeout rolled back the supplier |
| supplier | independent transaction, key retention and lookup | read the agent's expectation or fixture label |
| faults | drop before delivery, drop after commit, delay lookup | change the independent expected result |
| investigator | join spans and receipts, rank candidate causes | retry, approve or alter either ledger |
| ui | compare evidence and link to actual Sentry traces | fabricate a trace when the SDK is offline |

## 3. Identity and persistence

| Record | Required fields and invariants |
| --- | --- |
| Intent | intent_id, revision, supplier_id, item_id, quantity, amount_minor, currency, approval_ref, payload_digest. Freeze the approved snapshot. Distinct intents can have identical contents. |
| Dispatch | intent_id, revision, operation_id, protected_request_key, key_alias, payload_digest, retention_deadline. One active operation per approved intent and revision in corrected mode. Persist ahead of I/O. |
| Attempt | attempt_id, operation_id, run_id, trace_id, span_id, seq, action, result, elapsed_ms. Allocate a fresh attempt ID even after a restart. Append events. |
| Supplier receipt | receipt_id, supplier_scope, key_alias, intent_ref, revision, payload_digest, committed_seq. Independent receipt IDs determine side effects. |
| Finding | finding_id, evidence_ids, first_divergence, category, confidence_basis, unknown_fields, replay_case. Use evidence labels rather than numerical confidence. |

Write the dispatch record and claim its execution slot in one local transaction. Never hold a DB lock across a network call. A restarted worker must reconcile an unfinished slot before it can request a new send. The supplier stores its receipt and scoped idempotency mapping atomically. An existing key with identical content returns the original receipt. A changed payload on that key is rejected. The supplier does not enforce unique intent IDs because doing so would hide the failure under study. The deliberately faulty policy may generate a second operation for the same intent only inside its isolated fixture.

## 4. State machine

~~~mermaid
stateDiagram-v2
  [*] --> Approved
  Approved --> Prepared: validated and journaled
  Prepared --> InFlight: claim acquired
  InFlight --> Verified: matching receipt
  InFlight --> Unknown: timeout or crash
  Unknown --> Reconcile: resume or lookup
  Reconcile --> Verified: one exact receipt
  Reconcile --> Prepared: definitive absence and safe same-key retry
  Reconcile --> Hold: uncertain, conflicting, expired or superseded
  Verified --> [*]
  Hold --> [*]
~~~

A fresh attempt can reuse the same operation. An old approval cannot authorize a changed supplier, amount or revision. A lookup miss during a visibility delay is inconclusive. Retry only with definitive absence, an unexpired supplier guarantee, current approval and remaining budget. Maximum two sends and three lookups per intent in the study. Exhaustion yields a hold. Unknown outcome of an old revision blocks automatic dispatch of a replacement.

## 5. Finding the first divergence

1. Partition the journal by intent and approved revision. Order by persisted sequence and parent attempts. Use wall clocks only for display.
2. Join each dispatch to the observed tool span. Include a cross-run link if the process restarted. Report gaps rather than inferring missing spans.
3. For equal approved payloads, compare the first dispatch with the retry. Mark the first changed operation identity, unexpected revision or stale approval as a candidate. Different intent IDs stay separate.
4. Group supplier evidence by distinct receipt ID. Duplicate delivery of one receipt is a single effect. Two distinct matching commits prove a duplicate in the simulator. Two tool calls alone do not.
5. Replay from an identical clean snapshot under the alternative policies. Distinguish the injected transport fault, the observed policy divergence and the measured effect. If replay is unstable, preserve both outcomes.

## 6. Sentry implementation contract

Start with one genuine model request followed by a genuine tool call. Verify both and actual usage in the Sentry UI before building the full workflow. Follow the [Sentry agent integration guide](https://docs.sentry.io/product/agents/getting-started/). Use the supported SDK integration where available and validate custom spans against the current conventions. Avoid double instrumentation.

Each run has a parent trace. Keep provider/model, native input and output tokens, tool status, duration and safe synthetic aliases. Record one trace link per attempt. Link restarted runs through the persisted run and intent identifiers. Store raw keys only in the local isolated adapter. Disable collection of prompts, response bodies, authorization headers and identifying data unless explicitly allowlisted synthetic fields are needed. Review the outbound payload before enabling export. Use a separate test project and bounded sampling volume. If a real trace or usage is missing, mark the demo incomplete.

## 7. Interface and implementation order

The first screen shows one intent, attempt count and distinct committed receipts. Selecting a retry highlights the two aliases side by side. The lower panel separates the Sentry trace link, supplier evidence, and replay outcome. Empty states name the missing evidence. Use graphite, ivory and amber with text and shape cues. Make each step accessible without animation.

Build in order: instrumentation smoke test, isolated simulator, durable dispatch, three policies, read-only finding view, replay study, independent evidence check, submission materials. Stop before publication if the tracing requirement is unmet.

## Quality Engine V2 · optional verification

Preserve T01–T12. Vary delivery, acknowledgement loss, restart, delayed lookup, lookup outage, key expiry, revision change and repeated receipt notification. A flag may be masked by an earlier event. Record observed effects separately. Check the independent ledger for duplicates, false confirmations and holds. The faulty policy is an injected control.

Use a pinned [Quality Engine](https://github.com/hibi89/IL-LABS-Quality-Engine/tree/1fe661d13bad958cc5a2d41b6db4788e0ecdbf70) as an offline planner. No runtime dependency. The ordinary regression suite runs without QE. Keep policy 7 as the engine default. The [W07 study](https://github.com/hibi89/IL-LABS-Quality-Engine/blob/1fe661d13bad958cc5a2d41b6db4788e0ecdbf70/docs/QE-W07.md) does not establish a general advantage for M.

Compare BASE pairwise with M under eight exploration calls per arm plus up to four confirmation calls. BASE here is distinct from policy 7. Audit each plan before use. Record rejected plans, actual calls, rows, coverage changes and replay evidence. A causal replay changes one variable from a fixed starting state. Never count coverage as detected defects. Missing engine, invalid plan or missing oracle leaves extra validation unverified.

## Optional offline investigation ranking

Deferred until independent incidents exist. At the first timeout, freeze the send count, elapsed time and prior tool availability. Rank which cases an investigator should inspect first. Label duplicate effects later using independent supplier receipts. Never use later receipts as features or infer delivery from a risk score.

Compare chronological review and a simple retry-count rule at the same review budget on later, unseen incident families. Measure confirmed duplicates found in the first k reviews, false alerts and review cost. Group all policy replays of one fault together. Repeated scripted cases cannot establish predictive value. Keep T01–T12, QE, dispatch permissions and reconciliation unchanged. Without evidence use the original journal order.
