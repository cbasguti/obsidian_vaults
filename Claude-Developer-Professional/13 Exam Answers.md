---
tags: [ccdv-p, exam]
---
# 13 Exam Answers
Back: [[00 Home]] · Exam: [[12 Practice Exam]]

## Quick key
| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C | A | D | B | A,C | D | B | C | A | B,E | D | C | B | A |

| 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D | C,D | A | C | B | D | A | A,E | C | B | D | A | C | B |

| 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 | 42 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D | B,D | A | C | B | D | A | C | D | D,E | B | A | C | B |

| 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | 52 | 53 | 54 | 55 | 56 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D | A | A,B | C | D | B | C | A | D | B | C,E | A | C | B |

| 57 | 58 | 59 | 60 | 61 | 62 | 63 | 64 | 65 | 66 | 67 | 68 | 69 | 70 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D | A | B,C | C | D | A,D | B | C | A | D | B,E | C | A | B |

A "Choose 2" item counts as correct only if you picked exactly both right letters. Choose 2 items: 5, 10, 16, 22, 30, 38, 45, 53, 59, 62, 67.

## Your score by domain
The real score report gives percent correct per domain (it does not affect pass/fail). Score yourself the same way:

| Domain | Weight | Questions | Count | Correct | % |
|---|---|---|---|---|---|
| D1 Advanced Agent Architecture and Orchestration | 17% | 1–12 | 12 | | |
| D2 Production Integration, Reliability, and Knowledge Grounding | 20% | 13–26 | 14 | | |
| D3 Observability and Production Monitoring | 12% | 27–34 | 8 | | |
| D4 Advanced Debugging and Incident Response | 10% | 35–41 | 7 | | |
| D5 Evaluation Engineering and Quality Assurance | 12% | 42–49 | 8 | | |
| D6 Cost and Latency Optimization at Scale | 8% | 50–55 | 6 | | |
| D7 Runtime Guardrails and Production Security | 11% | 56–63 | 8 | | |
| D8 Agent Fleet Operations for Software Delivery | 10% | 64–70 | 7 | | |

**Total: ___ / 70** (goal ≥ 50). Review first any domain below 70%.

By skill: 1.1 = 1–4 · 1.2 = 5–7 · 1.3 = 8–9 · 1.4 = 10–12 · 2.1 = 13–16 · 2.2 = 17–19 · 2.3 = 20–23 · 2.4 = 24–26 · 3.1 = 27–29 · 3.2 = 30–32 · 3.3 = 33–34 · 4.1 = 35–38 · 4.2 = 39–41 · 5.1 = 42–44 · 5.2 = 45–47 · 5.3 = 48–49 · 6.1 = 50–52 · 6.2 = 53–55 · 7.1 = 56–58 · 7.2 = 59–61 · 7.3 = 62–63 · 8.1 = 64–65 · 8.2 = 66–67 · 8.3 = 68 · 8.4 = 69–70.

## Explanations and why the distractors fail

### Domain 1 — Advanced Agent Architecture and Orchestration
1. **C.** A capped, structured worker contract with conflicts made explicit and raw artifacts fetched by ID keeps the supervisor's context focused. A: a bigger window fits the dumps but keeps the cost and the attention dilution. B: moves the same raw volume into one read. D: fewer workers with wider scope still return raw dumps, just fewer of them.
2. **A.** Gate the irreversible, high-value commit in the harness and give the approver a decision-ready summary. B: a delay adds friction, not information, so rubber-stamping continues. C: an uncalibrated judge replacing a required human sign-off. D: self-reported risk is uncalibrated and non-deterministic.
3. **D.** A typed, harness-validated handoff carries the verified ID every time. A: the full transcript breaks context isolation and still makes the agent dig. B: a prompt-only nudge to search unstructured text. C: merging agents gives up the specialization to avoid fixing one contract.
4. **B.** Independent tasks in parallel, dependent tasks after their inputs exist, with outputs passed explicitly. A: retrying can't produce inputs that don't exist yet. C: serializes three independent fetches for no reason. D: duplicates fetching and context in two more agents.
5. **A, C.** Durable checkpoints make the run resumable; idempotency keys make replays harmless. B: makes preemption rarer, not survivable. D: asks the model to guarantee idempotency. E: in-memory state is lost on exactly the preemption you need to survive.
6. **D.** Pin the model per session, start new sessions on Y, and test resumed X histories before moving any in-flight session. A: changes everything at once with no evidence. B: discards weeks of session state. C: a summary loses the detail the case still needs, and was never tested on Y.
7. **B.** On-demand retrieval from an external store with provenance and a lifecycle for each entry. A: still loads a stale, unranked block every session. C: throws away valid knowledge along with the stale. D: moving the block doesn't fix staleness or volume, and it still adds the same tokens.
8. **C.** Workflow for the predictable 96% (with fixed validation), agent for the unusual 4%. A: a prompt for a deterministic step. B: loses the cases the agent handles well. D: pays the largest-model price to patch a structural problem.
9. **A.** A default harness plus shared patterns removes the bug classes found; an exception process keeps teams moving. B: reviews documents, not the bugs. C: observes the bugs instead of removing them. D: over-engineering that stalls delivery.
10. **B, E.** Clear stale tool results and persist the decisions that must survive. A: postpones the limit while cost keeps climbing. C: truncation also deletes the earlier decisions. D: prose is not where the tokens are; the tool results are.
11. **D.** Append the mode change after the cached prefix. A: tools come first in the prefix, so this invalidates even more. B: gives up caching for every turn of the conversation. C: a longer TTL can't make a changed prefix match.
12. **C.** Tool search with deferred loading, plus disambiguated names. A: one-line descriptions make similar tools harder to tell apart. B: over-engineered, and adds a routing failure point. D: output budget doesn't fix catalog bloat or name collisions.

### Domain 2 — Production Integration, Reliability, and Knowledge Grounding
13. **B.** Jittered exponential backoff honoring `retry-after`, plus shared admission control. A: more retries into the same limit. C: a permanent reroute for a transient, self-inflicted problem. D: fails users on a retryable error.
14. **A.** Circuit breaker, fail-fast degraded mode, half-open recovery and a bulkhead. B: holds threads even longer. C: a bigger pool still fills with blocked calls. D: drops retries that help with short overloads.
15. **D.** Per-platform configuration, a parity-safe fallback profile, and regular failover drills. A: 400s are request errors and never succeed on retry. B: removes resilience instead of fixing it. C: fixes the ID but still sends the unsupported feature.
16. **C, D.** Length stops need more budget or continuation; oversized prompts need a smaller request. A: an identical oversized request fails identically. B: the same truncation on another model, at extra cost. E: the undifferentiated retry path.
17. **A.** Input tokens per minute is the binding limit, and the job is latency-tolerant, so use the Batch API (about half the price). B: RPM is at 30%, not the constraint. C: output is 50 tokens; not the constraint. D: more concurrency produces more input-token 429s.
18. **C.** Enforced per-tenant quotas, priority classes and a separate path for bulk work. A: a request, not a control. B: raises the ceiling the next large tenant will fill. D: more retries into an exhausted pool.
19. **B.** A bounded queue with load shedding and deadline-aware dropping. A: a bigger queue means longer waits and more wasted spend. C: Batch can't serve interactive chat latency. D: more workers hit the same rate limit.
20. **D.** OAuth through the IdP gives per-user, scoped, revocable access to the remote server. A: still one shared identity. B: network location is not user identity. C: gives up the central server and spreads copies across 2,000 machines.
21. **A.** Additive changes, versioned breaking changes, deprecation timelines, canary rollout and contract tests. B: depends on every consumer reacting in time. C: makes the agent guess its own contract. D: an overcorrection that piles up near-duplicate tools.
22. **A, E.** Behavioral checks in the migration suite, then a progressive rollout with predefined rollback triggers. B: ignores a regression already visible in shadow. C: gives up the accuracy gain over a fixable issue. D: a brittle patch that leaves the format unenforced.
23. **C.** A versioned registry, the version on every trace, and flag-based rollout make rollback a config change. A: more review, same slow rollback and no traceability. B: slows change without making it safer. D: removes control and auditability.
24. **B.** Agentic search over the live repo handles change and multi-hop questions. A: a smaller staleness window, still no multi-hop. C: more stale chunks in context. D: asks for verification without a tool to verify with.
25. **D.** Hybrid lexical plus semantic retrieval with reranking fixes exact-identifier recall. A: bigger chunks dilute relevance. B: embeddings remain weak at exact tokens. C: improves honesty, leaves retrieval broken.
26. **A.** 71% of failures are ranking failures, so add or improve reranking first. B: addresses the 11% generation stage. C: re-chunks a corpus whose recall at 50 already works. D: replaces a mostly working pipeline.

### Domain 3 — Observability and Production Monitoring
27. **C.** Hierarchical traces per task, with model and tool spans and propagated context. A: unstructured content dumps, with privacy risk. B: aggregates can't show which step failed. D: trusts the model's own account of what it did.
28. **B.** Metadata by default; redacted or in-boundary, retention-limited content only when needed. A: access control doesn't stop regulated content leaving to a third party. C: throws away safe metadata. D: a prompt is not a data-handling control.
29. **D.** Writes on every request and no reads mean the prefix changes each time: unstable tool order and a leading timestamp. A: back-to-back misses rule out TTL expiry. B: 18k-token writes prove the prefix is above the minimum. C: cache writes prove caching works.
30. **B, D.** Quality (task success or groundedness) and degraded-completion rates capture what an HTTP 200 hides. A, C, E: load and cost signals, not user-facing quality.
31. **A.** Pinned snapshots, the served model ID on every trace, and quality SLIs segmented by model. B: latency doesn't reflect quality. C: quarterly is far too slow. D: sparse, lagging feedback with no attribution.
32. **C.** SLO burn-rate alerting pages on impact and filters noise. A: a fixed count ignores traffic volume. B: removes detection. D: still pages on transient blips.
33. **B.** Cohort analysis surfaces systemic issues invisible in single traces. A: more of the approach that already failed. C: more data, no analysis. D: faster trace-by-trace reading is still trace-by-trace.
34. **D.** Tail-based sampling keeps the rare, interesting traces; a uniform baseline keeps rates honest. A: ten times the cost and still drops most rare failures. B: a temporary fix. C: biased, and misses the failures of other tenants.

### Domain 4 — Advanced Debugging and Incident Response
35. **A.** Correct tool data and a mislabeled `tool_result` put the fault in the harness. B: the model read faithfully what it was given. C: the tool logs show correct responses. D: a prompt workaround that leaves the bug in place.
36. **C.** A refusal regression with a clear cause: restore the context and guard it with cohort regression cases. A: hides the regression on another model. B: length is not the failure class. D: degrades service for the affected cohort.
37. **D.** Measure the rate across many runs, compare cohorts of traces, and accept only fixes that move the rate. A: temperature 0 doesn't guarantee determinism and hides variance. B: one trace can't tell you about a rate. C: a guess that costs more.
38. **D, E.** Fix the lossy handoff with verbatim spans and verify citations deterministically. A: the writer can't check figures it no longer sees. B, C: fix the retrieval stage, which already works.
39. **B.** Roll back to the known-good version, confirm recovery, communicate, then investigate. A: debugs while billing stays stalled. C: an untested fix forward. D: changes another variable mid-incident.
40. **A.** Regression evals, new monitoring and a blameless postmortem with owned actions. B: documents the lesson but changes no gate or alert. C: friction, not detection. D: slows every change without targeting this failure class.
41. **C.** Timing and cohort point to the index rebuild, so roll it back first. A: the prompt didn't change. B: the served model is pinned and unchanged. D: degrades answers without removing the cause.

### Domain 5 — Evaluation Engineering and Quality Assurance
42. **B.** Remove contamination, restore a clean hold-out, refresh with production failures and harder cases. A: a stricter bar on a test that measures nothing. C: drops offline gating altogether. D: paraphrases inherit the contamination.
43. **D.** Per-slice no-regression criteria plus hard behavioral checks. A: a higher average can still hide a collapsed category. B: a median hides it even better. C: manual QA doesn't scale or define the bar.
44. **A.** Retrieval precision and recall plus groundedness show where in the pipeline quality breaks. B: surface overlap, not support in the sources. C: length is a proxy. D: sparse, biased feedback alone.
45. **A, B.** Anchored rubric with correctness caps, then re-measured agreement with humans before gating. C: a bigger model is not calibration. D: a crude correction that penalizes long correct answers. E: averaging reduces noise, not bias.
46. **C.** Pin the judge, recalibrate and re-baseline on version changes. A: assumes the jump is real improvement. B: fits the threshold to the old rate without checking agreement. D: averaging two uncalibrated judges is still uncalibrated.
47. **D.** Human-human agreement is the ceiling, so fix guidelines and adjudicate first. A: overfits to one annotator. B: removes the ground truth. C: more inconsistent labels.
48. **B.** Powered test, task-matched primary metric, guardrail metrics. A: a 0.8-point gap on 2% feedback is likely noise. C: turns an inconclusive test into a full rollout. D: self-rating is not a quality measure.
49. **C.** Exact fields, calibrated judgment, task outcomes and grounding, matched to each task type. A: mismatched in every row. B: one proxy for four task types. D: right for extraction, proxies elsewhere.

### Domain 6 — Cost and Latency Optimization at Scale
50. **A.** Route each ticket class to the cheapest model that passes evals, with escalation on failure. B: accepts a 25% failure rate on complex tickets. C: caching helps but leaves the main lever unused. D: Batch breaks real-time support.
51. **D.** A component cost model with mix shifts and scenarios. A, B: linear multiples miss the falling cacheable share and rising output. C: an arbitrary extrapolation.
52. **B.** Real-time per-tenant metering with hard caps, plus per-run limits in the harness. A: asks the runaway loop to stop itself. C: detects after the spend. D: cheaper calls in an unbounded loop still add up.
53. **C, E.** Streaming brings first visible text forward to TTFT; caching the prefix cuts TTFT. A: Batch makes latency far worse. B: shortens the wait only by truncating answers, and can never get below the 2.9 s TTFT. D: retries add load and latency.
54. **A.** Parallel tool use with concurrent execution collapses six round trips into one. B: perceived, not total, latency. C: a bigger model is usually slower per turn. D: more output tokens add latency.
55. **C.** Eval-verified effort reduction where the extra reasoning buys almost nothing. A: streaming doesn't help a caller that needs the final label. B: Batch is the opposite of a 2 s target. D: input processing isn't the bottleneck.

### Domain 7 — Runtime Guardrails and Production Security
56. **B.** Deterministic pre-execution denial and approval routing, plus least-privilege credentials. A: the prompt control already failed. C: `PostToolUse` alerts after the destroy. D: effort doesn't remove the capability.
57. **D.** An isolated sandbox with no production credentials, allowlisted egress and no internal routes. A: prompt-only. B: removes the capability the product needs. C: observes the exposure instead of removing it.
58. **A.** Labeled precision and recall, detector fixes for each error type, per-risk thresholds, re-test. B: removes the control. C: trades false positives for more missed leaks. D: prompt-only.
59. **B, C.** Cut the exfiltration channel and scope private-data access while untrusted content is in play. A: prompt-only, already shown bypassable. D: detects after the leak. E: probabilistic resistance is not a boundary.
60. **C.** An enforced allowlist of reviewed, pinned versions, re-reviewed on every update. A: depends on spotting hidden text. B: antivirus doesn't parse tool descriptions. D: discards the integration value.
61. **D.** Provenance on memory, no authority from memory, and memory-poisoning red-team cases. A: prompt-only. B, C: destroy the memory's value and leave the design flaw.
62. **A, D.** Federated short-lived credentials remove the static secret; per-agent identities and audit logs give attribution. B: a long-lived secret can still leak between rotations. C: weaker storage. E: masking reduces one leak path only.
63. **B.** A least-privilege, read-only role scoped to the views, with limits and audit. A: prompt-only. C: a bypassable syntactic filter. D: a probabilistic gate in front of excess privilege.

### Domain 8 — Agent Fleet Operations for Software Delivery
64. **C.** Isolated worktrees, file ownership, one integration step for shared files, and sequential merges with integration tests. A: gives up parallelism. B: instruction-based coordination. D: a home-built lock the agents may not honor.
65. **A.** A simultaneous fleet-wide drop with one shared symptom points to shared infrastructure. B: the symptom is registry timeouts, not model output. C: individual prompts can't explain a synchronized drop. D: burns more budget on a broken dependency.
66. **D.** Shadow mode, calibration against human review by category, then gating only where it meets the bar. A: uncalibrated authority from day one. B: gates on an unmeasured label. C: size is a weak proxy for risk.
67. **B, E.** Automate verification before humans look, and focus human review by risk. A: time spent is not attention. C: removes human oversight. D: throttles output without improving review where it matters.
68. **C.** Bounded permissions and budgets, deterministic guards, PR output, checkpoints and escalation. A: prompt-only limits. B: discards the value of automated first response. D: detects after the damage.
69. **A.** Managed settings take precedence over user, local and project settings. B: project settings can be overridden and don't cover other work. C: guidance, not enforcement. D: CLAUDE.md is context, not policy.
70. **B.** Ownership, versioning, review on every change, and pinned, allowlisted consumption. A: kills reuse. C: popularity is a proxy metric. D: periodic scans miss behavior-level exfiltration.

## Score interpretation
| Score | Meaning | Next step |
|---|---|---|
| ≥ 58 | Ready | Re-read the explanations for your misses, skim the official blueprint the day before, and book the exam. |
| 50–57 | Close | For every miss, name the distractor pattern you fell for (over-engineering, prompt-only control, detect instead of prevent, wrong component, proxy metric, retry everything), then re-study those skills. |
| < 50 | Not yet | Work through your weakest domains (score table above) against the official blueprint skills, then retake in a few days. |

> Real pass = scaled 720 on 100–1,000, not a fixed percentage. ≥ 50/70 here is a practice target, not a prediction of your scaled score.
