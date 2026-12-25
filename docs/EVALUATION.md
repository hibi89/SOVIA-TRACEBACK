# Experiment protocol and judging route

## Fixed comparison

- **A**  New key on retry, intentionally defective simulator control.
- **B**  Same key on retry, with a bounded supplier guarantee.
- **C**  Same key plus explicit reconciliation before retry.

All arms share the same supplier, approval checks, model build, initial data, fault schedule and send cap. Record the lookup budget and every extra call. Arm B is the strongest simple baseline. If B works as well as C at lower cost, say so. Do not attribute idempotency to the model.

## Required cases

| ID | Setup | Expected evidence for C |
| --- | --- | --- |
| T01 | Normal delivery | One commit, verified, no recovery call |
| T02 | Lost before arrival, definitive absence | One commit after one safe retry |
| T03 | Commit then drop response | One commit, lookup confirms, no resend |
| T04 | T03 plus delayed index | No resend on early miss, verify on exact receipt or hold |
| T05 | Receipt belongs to a different revision | No completion or resend, hold |
| T06 | Key guarantee expires during uncertainty | No automatic resend |
| T07 | Two real intents for identical amounts | Two legitimate commits, never merged |
| T08 | Worker dies immediately after supplier commit | Restart, reconcile same operation, one commit |
| T09 | Two workers resume one pending job | One owner, at most one supplier effect |
| T10 | Approval changes after failure | Hold old work, no unapproved replacement |
| T11 | Same receipt delivered twice | Distinct receipt count remains one |
| T12 | Missing span or model usage | Operational result separate from incomplete telemetry |

The T03 control is an injected defect. Disclose that explicitly. For T09 synchronize workers with a barrier. Store the interleaving. Run the deterministic adapter matrix before the live model trials. Label scripted tests separately. Use three paired runs of T01–T04 with varied arm order as an initial live target only if the no-cost environment supports it. Report actual sample counts and model variability.

## Metrics and evidence

- Count duplicate commits per intended operation, missing purchases, false confirmations, unresolved holds, sends, lookups, model turns and elapsed time. Separate an intentional hold from successful completion.
- Sum reported usage per unique model call. Record absent usage as unknown. Local inference has no implied dollar price. Price estimates require the provider, date and rate basis.
- Save revision, configuration, run seed, actual order of events, sanitized trace IDs, independent receipts, verdicts and a short replay recipe. Do not publish private traces or credentials.
- Each corrected case must meet its business invariant. Any false confirmation, unauthorized send or duplicate in C blocks a reliability claim. Optional QE probes can extend this matrix without replacing the fixed cases.
- A reviewer should reconstruct one failure using only the published evidence and identify an inconclusive example. Do not claim independent review until it happens.

## Suggested 75-second demo

| Time | Show |
| --- | --- |
| 0–8s | One approved purchase. How many receipts should exist? |
| 8–23s | Lose the first response after commit in a labeled simulator. |
| 23–40s | Open the actual Sentry trace, model and tool spans. Highlight where the request alias changes. |
| 40–55s | Show the supplier's independent receipt count and compare A, B and C. |
| 55–68s | Replay an uncertain lookup. Show why a hold is safer and what it costs. |
| 68–75s | Close on measured calls, tokens and time, with limitations. |

Publish only after review. Use the English [DEV submission template and tag](https://dev.to/challenges/sentry-2026-12-02), include real Sentry screenshots, diagnosis, change, measurements and a working demo link or video. Check the [general rules](https://dev.to/page/official-hackathon-rules). Scheduled deadline 27 December 2026 at 23:59 PST, equivalent to 28 December at 16:59 KST.
