---
tags: [ccdv-f, exam]
---
# 12 Exam Answers v2
Back: [[00 Home]] · Exam: [[11 Practice Exam]]

## Quick key
| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C | A | D | B,D | A | C | B | D | A | C | B | C | D | A,C,D | A | D | A,C | B |

| 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C | A | A,C | B | D | C | B | D | B,D | A | C | B | A,C,D | D | B | A | C |

| 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | 52 | 53 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D | A | C | B | D | A | B | C | A | D | B | A,D | C | B | D | C | A | B |

## Explanations and why the distractors fail

### Domain 2
1. **C.** The API is stateless and your state was tied to one instance. Caching (A) makes the prefix cheaper; it does not provide memory.
2. **A.** Batch results are **not guaranteed to be in order**: match them by `custom_id`. Each request can fail or expire independently.
3. **D.** Tool input arrives as partial JSON fragments; it is only valid once the block closes.
4. **B, D.** Retry only what's transient, with backoff+jitter, and bound attempts/time. A retries non-retryable errors; C is false (529 = overloaded, retry it).
5. **A.** A key on the client can be extracted even if restricted or obfuscated. Proxy + user auth + limits.
6. **C.** Validate and retry with the concrete error. Temperature 0 does not guarantee the schema.
7. **B.** `max_tokens` is the cause; raise the limit (streaming for long outputs) and handle that stop_reason explicitly.
8. **D.** Caching requires an identical prefix; a changing time at the start always invalidates it.
9. **A.** Idempotency in the service that writes. Asking Claude is not a guarantee.
10. **C.** The Files API avoids resending the file; `cache_control` makes repeated reads cheaper.
11. **B.** The endpoint accurately counts what you will send (images and tools included).
12. **C.** An initial HTTP 200 doesn't guarantee the stream finishes successfully.
13. **D.** With the request-id, model, parameters and prompt version you can reproduce and escalate.
14. **A, C, D.** `model`, `messages`, `max_tokens`. `system` and `stream` are optional.
15. **A.** Every `tool_use` needs its `tool_result` in the next user message, with the results **first**.
16. **D.** 413 = too large; retrying the same thing won't help.
17. **A, C.** Streaming improves perceived latency; caching the prefix cuts the time to process it. Batch makes latency worse.
18. **B.** An exposed key is considered compromised: rotate + secret manager + log redaction.

### Domain 5
19. **C.** Meets the bar (≥95%) at the lowest cost.
20. **A.** Router with evals. B and C sacrifice cost or quality.
21. **A, C.** Writing costs more (1.25× with a 5-min TTL; 2× with 1 h); any prefix change invalidates. B is false: reads are 0.1× on most models, but some have a lower value (✅ verified: Opus/Sonnet 5.5 ≈ 0.05×). D is false: it doesn't affect output.
22. **B.** Static first, dynamic last.
23. **D.** ✅ Verified in the docs: on 4.7+ models (including 5.x) `enabled + budget_tokens` returns 400; use `thinking: {"type": "adaptive"}` + `output_config.effort`. **Classic rule for older models:** `budget_tokens` ≥ 1024 and < `max_tokens`. Know both in case the exam asks the classic one.
24. **C.** Measure first; then the levers in order.
25. **B.** Temperature 0 reduces variation, it doesn't guarantee determinism.
26. **D.** Grounding + citations verified in code.
27. **B, D.** Even if everything fits, it costs more, takes longer and may perform worse.

### Domain 1
28. **A.** Fixed steps = workflow. An agent adds cost and risk without need.
29. **C.** Subtasks unknown in advance = orchestrator-workers.
30. **B.** Classify and dispatch = routing.
31. **A, C, D.** Iteration cap, budget/timeouts, and a human for sensitive actions.
32. **D.** Subagents return summaries, not dumps.
33. **B.** Control goes in the execution layer, not in the prompt's prose.
34. **A.** Evaluator-optimizer with explicit criteria and a round cap.
35. **C.** External memory + compaction + goal re-injection.

### Domain 6
36. **D.** Documents first, question at the end, XML and quotes.
37. **A.** Diverse, balanced examples.
38. **C.** Positive, specific instructions with examples.
39. **B.** Tags help but aren't enough on their own: defense in depth.
40. **D.** More context isn't better; select and reorder.
41. **A.** Reason inside a tag and parse only the answer.

### Domain 8
42. **B.** The description is the tool's interface; reduce overlap.
43. **C.** `tool` forces a specific one; `any` allows any tool.
44. **A.** Resources = data/context controlled by the application.
45. **D.** Remote = Streamable HTTP + OAuth with minimal scopes.
46. **B.** Return what's needed, not everything.

### Domain 7
47. **A, D.** Human gate/allow-list on the action, and content treated as data with fewer tools. B and C are not reliable controls.
48. **C.** Minimize/redact and define retention.
49. **B.** Model output is untrusted input.
50. **D.** Authorization outside the model, using the session identity.

### Domain 3 and 4
51. **C.** What must always hold = deny permission/hook. CLAUDE.md is advisory.
52. **A.** Skill in `.claude/skills/<name>/SKILL.md`: loaded on demand based on its description.
53. **B.** Calibrate against humans and control the judge's biases.

## Your score
| Domain | Questions | Correct | % |
|---|---|---|---|
| D2 Applications | 1–18 | | |
| D5 Model/Optimisation | 19–27 | | |
| D1 Agents | 28–35 | | |
| D6 Prompt/Context | 36–41 | | |
| D8 Tools/MCP | 42–46 | | |
| D7 Security | 47–50 | | |
| D3 Claude Code | 51–52 | | |
| D4 Eval | 53 | | |

**Total: ___ / 53** (goal ≥ 38). Review first anything where you're below 70%.
