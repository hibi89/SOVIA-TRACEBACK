# SOVIA TRACEBACK

**The Cost of a Second Try** · IL LABS · [Sentry Agent Tracing Challenge](https://dev.to/challenges/sentry-2026-12-02)

> A buyer approved 76 sensors. The agent reported success. Why did the supplier record 152?

The supplier saved the order before the reply disappeared. Our faulty retry changed one character in the request key. To the supplier, that meant a second purchase.

This repository documents a working local experiment. All orders are synthetic. Three real Sentry traces cover the same simulated incident under different recovery policies. The runtime, raw telemetry and unpublished submission materials stay outside this public repository.

## Technical walkthrough

### Follow the second tool call

In Sentry Agent Activity, open the Buyer span and inspect the first submit. The Agents list showed zero errors, yet this child span reported `deadline_exceeded` and `no_response`. Compare the alias in its Attributes with the alias on the next tool call. Then check the supplier receipts for the approved intent.

| T03 policy | First key | Second tool and key | Agent duration | Receipts | Units recorded |
| --- | --- | --- | ---: | ---: | ---: |
| A · Injected fault | OP-01 | retry OP-01**X** | 3.97 s | 2 | 152 |
| B · Reuse the key | OP-01 | retry OP-01 | 3.55 s | 1 | 76 |
| C · Check first | OP-01 | lookup OP-01 | 3.71 s | 1 | 76 |

Each trace contains two model calls and two tool calls. The first chat used 52 input and 10 output tokens. The second used 62 input and 10 output tokens. **All three used 134 tokens.** The difference appears in the tool arguments and the supplier's records.

A and B received the same retry proposal. The application assigned the key. That makes the key assignment the first place to fix. C recovered the receipt with a read and skipped another write.

These are three selected demonstrations, one per policy. Their durations cannot establish a speed ranking. Inference ran locally. Sentry provided no dollar estimate and we did not measure electricity use.

### How the parts work together

| Component | Technology | Responsibility |
| --- | --- | --- |
| Buyer agent | Qwen3 4B Instruct via Ollama | Propose an action from a constrained set of tools. The Python harness checks it before dispatch. |
| Execution | Python and SQLite | Keep the approved intent, request key, worker claim and ordered buyer journal. The application owns retry policy. |
| Supplier simulator | Separate SQLite database | Commit a receipt under a unique request key. A repeated key returns the existing receipt within the simulated guarantee. |
| Observability | Sentry Python SDK 2.78.0 | Record an agent span with chat and tool children, token counts, tool aliases, results and timeout status. The exporter allowlists fields and excludes prompts and customer data. |
| Evidence replay | HTML, CSS, JavaScript and SVG | Compare tool paths, recorded span attributes and ledger rows. Switching policies replays evidence without sending another order. |
| Verification | Python, offline Quality Engine probes and Playwright | Check trace completeness, reconcile receipts independently, exercise fault combinations and test the packaged replay across screen sizes. |

### When a retry is safe

Policy C follows this simplified decision procedure after the first reply goes missing.

```python
if approval_changed or key_guarantee_expired:
    return hold_for_review()

receipt = lookup(original_key)
if receipt.index_pending:
    receipt = lookup(original_key)  # one bounded recheck
if receipt.matches(intent, revision, quantity):
    return verified(receipt)
if receipt.definitively_absent:
    return retry(original_key)
return hold_for_review()
```

T02 tests the opposite failure. The first request never reached the supplier, so a confirmed absence permits a retry. T05 records a different revision and requires review. T07 preserves two separately approved purchases even when quantities match. T12 removes a token counter from a successful replay. Its usage becomes unknown while its receipt remains valid.

### What changed after the pilot

Our first A pilot produced zero duplicates but held nine of twelve cases. The guard blocked proposals for unavailable tools. We constrained the choices during recovery and repeated the comparison. We count holds separately so that a system cannot look reliable simply by refusing work.

| Local constrained runs | Runs | Extra commits | Holds | Write attempts | Reads | Total tokens | Median elapsed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 12 | 6 | 0 | 21 | 0 | 1,392 | 5,338.0 ms |
| B | 12 | 0 | 0 | 21 | 0 | 1,392 | 5,658.9 ms |
| C | 12 | 0 | 0 | 15 | 12 | 1,572 | 5,295.2 ms |

These local measurements cover four fixtures in three rotations per policy. Local elapsed time includes setup outside the agent span. Compared with B, C avoided six writes at a cost of twelve reads and 180 additional tokens. B is attractive when retries are cheap and key reuse is guaranteed. C is useful when confirmation matters before another write.

### What the checks establish

The release check reconciled 36 scripted records, 36 pilot records, 36 constrained records and three Sentry-backed records. It rejected seven deliberately altered ledger copies covering receipt ID, intent, revision, key, quantity, deletion and duplication. A separate telemetry check validates span ordering and coverage. A complete trace alone cannot prove purchase quantity.

The offline Quality Engine comparison evaluated policy C against a 256-combination simulated fault matrix. These combinations are separate from the model runs. ML-based investigation ranking remains a research proposal. It has no authority over purchasing decisions.

Repeated fixtures cannot establish real-world failure rates or guarantee exactly-once behavior in production.

[Original design](docs/BLUEPRINT.md) · [Experiment plan](docs/EVALUATION.md) · [한국어 설계 요약](docs/KO.md) · [Portfolio](https://github.com/hibi89/hackathon-command-center-2026/blob/main/projects/SOVIA.md) · [ML protocol](https://github.com/hibi89/IL-LABS-SOVIA/blob/main/docs/ML-ANALYSIS.md) · [Contest rules](https://dev.to/page/sentry-2026-12-02-contest-rules)
