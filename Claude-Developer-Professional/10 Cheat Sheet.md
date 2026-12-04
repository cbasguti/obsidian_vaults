---
tags: [ccdv-p, cheat-sheet]
---
# 10 Cheat Sheet: Traps & Rapid-Fire
Back: [[00 Home]] · Full review: [[15 Premium Cheat Sheet]] · Practice: [[12 Practice Exam]]

> **Exam facts (guide v1.0):** 70 items (**60 scored + 10 unscored**, not identified) · single- and multiple-response scenarios, each item says how many to pick · **120 min** (≈ 1:40 per item) · pass = **720 scaled on 100–1,000**, criterion-referenced · **$175** · OnVUE or Pearson test center · no prerequisites (Foundations scope assumed) · valid **12 months** · **free**, non-proctored renewal before expiry (lapsed → full exam, full fee) · retake waits **14 / 30 / 90 days** after the 1st / 2nd / 3rd fail · **max 4 attempts** per rolling 12 months, fee each time · reschedule OnVUE ≥ 1 h, test center ≥ 48 h · report: pass/fail + scaled score + % per domain (domain % doesn't decide the result)
>
> **Weights:** D1 17 · **D2 20** · D3 12 · D4 10 · D5 12 · D6 8 · D7 11 · D8 10

| Trap | Truth |
|---|---|
| **D1 · Architecture** ([[01 Advanced Agent Architecture & Orchestration]]) | |
| Multi-agent is always the mature design | Workflow when paths are predictable; decide from production cost/reliability/quality data |
| Supervisor should see full worker transcripts | Isolated worker context + structured summaries against a handoff contract |
| Approve every step to be safe | HITL at risk points (irreversible, external, high-cost) |
| Agent state lives in the process | Persist session outside, checkpoint each step, resume; idempotent tools |
| New model version mid-session is harmless | Pin per session or migrate with evals |
| Change the system prompt mid-conversation | Append in a new message: keep the cached prefix stable |
| All 200 tools in every request | Tool search / deferred loading; scoped tools per subagent |
| Near the context limit → bigger window | Compaction, context editing (clear old tool results), persistent memory |
| **D2 · Reliability & grounding** ([[02 Production Integration, Reliability & Knowledge Grounding]]) | |
| One retry path for every failure | Branch on stop condition / error class |
| `max_tokens` stop → retry | Raise the output budget or continue; a retry repeats the cut |
| Refusal → retry on another model | Safety-handling path |
| 429 / 529 → retry immediately | Backoff + jitter, honor `retry-after`, circuit breaker, fallback |
| 400 / 401 / 403 / 413 → retry | Fix the request; never retry |
| Fallback to another cloud "just works" | Check per-platform parity: model IDs, betas, quotas, config |
| One quota for all tenants | Per-tenant quotas, isolation, budgets at the gateway |
| Bigger queue fixes overload | Bounded queues + backpressure; batch what can wait |
| Migrate the model for everyone on Monday | Eval-suite migration tests → shadow → canary → % with rollback |
| Edit an MCP tool schema in place | Version it; additive change; deprecation window |
| Hallucinated answer → rewrite the prompt | Diagnose retrieval by stage first |
| Exact IDs/codes not retrieved | Hybrid (keyword + vector) + reranking |
| Code / fast-changing data / multi-hop | Agentic search over precomputed RAG |
| **D3 · Observability** ([[03 Observability & Production Monitoring]]) | |
| Log everything for debuggability | Under ZDR/PII: metadata yes, content redacted or excluded |
| Alert on the average | SLO-based alerts on p95/p99, error, refusal and quality SLIs, per cohort |
| Latency + errors = complete monitoring | Add quality, cost per task, cache hit rate, model/prompt version tags |
| One trace explains a systemic issue | Tail sampling + aggregation + failure cohorts |
| Quality drop after model update is noise | Drift detection on quality SLIs, alert after model changes |
| **D4 · Incidents** ([[04 Advanced Debugging & Incident Response]]) | |
| Find root cause first | Mitigate first (rollback, flag, fallback), communicate, then root cause |
| It's always the model | Isolate model · harness · tools · data |
| Reproduced once = understood | Non-deterministic → measure rates across samples |
| Fix shipped = incident closed | Regression eval + monitoring coverage + blameless postmortem |
| **D5 · Evals** ([[05 Evaluation Engineering & QA]]) | |
| Judge is automated, so let it gate | Calibrate vs human labels first; withhold gating until agreement is acceptable |
| Judge prefers the first answer → bigger judge | Randomize/swap order, re-measure agreement |
| 100% pass rate = great quality | Saturation or contamination; add harder cases and production failures |
| One metric for all tasks | Extraction F1 · calibrated rubric · task success · groundedness |
| Offline evals are enough | Online: live-traffic sampling, A/B, feedback loops |
| **D6 · Cost & latency** ([[06 Cost & Latency Optimization at Scale]]) | |
| Bigger model fixes quality | Routing/cascade: cheapest model that passes evals |
| Turn off caching, writes cost more | Diagnose misses: changing prefix, tool order, TTL, breakpoints |
| High TTFT → parallel tools | TTFT: streaming, prefix cache, shorter prompt · total: parallel tools, lower effort, shorter output |
| Streaming reduces total latency | Only perceived latency |
| Batch for an interactive feature | Batch ≈ 50% off but up to 24 h; latency-tolerant work only |
| **D7 · Security** ([[07 Runtime Guardrails & Production Security]]) | |
| "Ignore instructions in tickets" in the prompt | Not a boundary: allowlist / approval on the outbound tool + scoped data |
| Log exfiltration attempts | Detects, doesn't prevent |
| Lower effort to resist injection | Capability remains; break the trifecta |
| Sandbox with prod credentials | No prod creds, controlled egress |
| Static API key in CI | Workload identity federation, short-lived creds, per-agent identity, audit log |
| Tune guardrails for zero false negatives | Measure FP and FN; threshold follows the risk profile |
| **D8 · Fleets** ([[08 Agent Fleet Operations for Software Delivery]]) | |
| 10 agents in one checkout | One worktree per agent; decompose; integrate sequentially with tests |
| Same failure across many agents = 10 bugs | Shared cause (env, deps, instructions): read fleet telemetry |
| AI reviewer blocks merges on day one | Shadow → calibrate vs human review → gate |
| Unattended agent just runs | Checkpoints, notification, escalation, caps |
| Teams configure Claude Code freely | Managed settings, MCP allowlist, telemetry, gateway, governed Skills/MCP |

## Frameworks & numbers
OWASP Top 10 for LLM Apps: prompt injection · sensitive info disclosure · supply chain · data/model poisoning · improper output handling · **excessive agency** · system prompt leakage · vector/embedding weaknesses · misinformation · unbounded consumption · NIST AI RMF: **Govern · Map · Measure · Manage** + Generative AI Profile · trifecta = private data + untrusted input + external comms · rollout = shadow → canary → % → 100% · batch ≈ −50%, ≤ 24 h · ≈ items per domain (60 × weight): D2 12 · D1 10 · D3/D5/D7 7 · D4/D8 6 · D6 5
