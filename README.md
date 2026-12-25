# SOVIA TRACEBACK

## Confirmed scope · 2026-12-25

One approved order produces two receipts after a lost reply. Compare a new key, key reuse and reconciliation.

**Verification plan.** Keep T01–T12. QE explores combinations of transport faults. ML may rank investigations once independent histories exist.

**Evidence still needed.** Match a real Sentry trace to model usage, tool calls and supplier receipts. Verify missing telemetry separately.

[Design](docs/BLUEPRINT.md) · [Portfolio](https://github.com/hibi89/hackathon-command-center-2026/blob/main/projects/SOVIA.md) · [ML protocol](https://github.com/hibi89/IL-LABS-SOVIA/blob/main/docs/ML-ANALYSIS.md)

**The Cost of a Second Try** · IL LABS · Sentry Agent Tracing Challenge

> The supplier saved the order. The agent heard nothing. What did the retry change?

A purchasing agent loses the first response. Its next tool call looks successful, yet the supplier may have recorded the same purchase twice. TRACEBACK is designed to pinpoint where one approved purchase became two distinct requests and test whether the proposed fix actually prevents a duplicate.

**Design v1.0 · documentation only.** No live orders, production integration, benchmark results or contest submission. All scenarios are synthetic.

[Technical blueprint](docs/BLUEPRINT.md) · [Experiment and demo plan](docs/EVALUATION.md) · [한국어 설계 요약](docs/KO.md)

## The three pieces of evidence

| Question | Evidence |
| --- | --- |
| Did the agent try again? | Sentry model and tool spans, grouped by one business intent |
| Did the retry change identity? | A comparison of non-secret request aliases and the approved revision |
| Was anything duplicated? | Independent receipt rows from the simulated supplier |

The central experiment compares a fresh request key, a stable key, and a stable key with receipt reconciliation. A safe hold counts against completion. Two intentional purchases for the same amount must both survive.

## Entry scope

A new standalone build for the [DEV challenge](https://dev.to/challenges/sentry-2026-12-02). The [contest rules](https://dev.to/page/sentry-2026-12-02-contest-rules) require a real Sentry trace, screenshots, a technical explanation and a demo. Those artifacts will be added only after verification. No private SOVIA runtime is required by the proposed design.
