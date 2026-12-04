---
tags: [ccdv-p, comparison]
---
# 16 Developer Foundations vs Developer Professional
Back: [[00 Home]] · Full review: [[15 Premium Cheat Sheet]] · Traps: [[09 Anti-Patterns & Distractors]]

> [!tip] Why this note exists
> The CCDV-P guide says Foundations scope is **assumed knowledge**: it won't be taught again, but answer options will rely on it. Professional then asks a different question. Foundations asks whether you can **build and ship** a Claude application correctly. Professional asks whether you can **operate** one: keep it inside its SLOs, respond to incidents, control spend across tenants, harden it against attack, and direct fleets of coding agents. This note shows what to keep, what goes deeper and what is new.

---

## 1. At a glance
| | **CCDV-F**: Developer Foundations | **CCDV-P**: Developer Professional |
|---|---|---|
| Items | 53 | **70** (60 scored + 10 unscored, not identified) |
| Time | 120 min (≈ 2:15 per item) | 120 min (**≈ 1:43 per item**) |
| Pass | 720 / 1,000 | **Scaled 720** (100–1,000), criterion-referenced |
| Price | $125 | **$175** |
| Prerequisite | None | None; CCDV-F recommended, its scope **assumed** |
| Domains | 8, very uneven (33.1% down to 2.6%) | 8, fairly even (**20% down to 8%**) |
| Central question | "Do you **build it right**?" (correct API call, pattern, model tier) | "Can you **run it in production**?" (measure, diagnose, contain, roll back) |
| Typical stem | "Which approach / parameter / pattern should you use?" | "Traces show X after a model update. What is the **best change** / **first action** / **additional control**?" |
| Evidence in the stem | A requirement (latency, cost, volume) | **Production data**: traces, cohorts, agreement rates, cost curves, red-team findings |
| Intended candidate | Developer building on the Claude API | Senior/staff SWE, platform/SRE, solutions engineer who has shipped a tool-using agent to production, often in regulated environments |

---

## 2. How the domains map
```mermaid
flowchart LR
    subgraph DF["Developer Foundations"]
        F2["D2 Applications & Integration 33.1%"]
        F5["D5 Model Selection & Optimisation 16.8%"]
        F1["D1 Agents & Workflows 14.7%"]
        F6["D6 Prompt & Context Eng. 11.0%"]
        F8["D8 Tools & MCP 10.6%"]
        F7["D7 Security & Safety 8.1%"]
        F3["D3 Claude Code 3.1%"]
        F4["D4 Eval, Testing & Debugging 2.6%"]
    end
    subgraph DP["Developer Professional"]
        P1["D1 Agent Architecture 17%"]
        P2["D2 Integration, Reliability & Grounding 20%"]
        P3["D3 Observability 12%"]
        P4["D4 Debugging & Incidents 10%"]
        P5["D5 Evaluation Engineering 12%"]
        P6["D6 Cost & Latency 8%"]
        P7["D7 Guardrails & Security 11%"]
        P8["D8 Agent Fleet Ops 10%"]
    end
    F2 --> P2
    F2 -. "logging, request-id" .-> P3
    F5 --> P6
    F1 --> P1
    F6 -. "context mgmt" .-> P1
    F6 -. "RAG, grounding" .-> P2
    F8 -. "remote MCP, versioning" .-> P2
    F7 --> P7
    F3 ==> P8
    F4 ==> P3
    F4 ==> P4
    F4 ==> P5
```

| CCDV-F domain (weight) | Where it goes on CCDV-P | What changes |
|---|---|---|
| **D2 Applications & Integration (33.1%)** | [[02 Production Integration, Reliability & Knowledge Grounding]] (2.1–2.3), parts of [[03 Observability & Production Monitoring]] | From "retry 429/529 with backoff" to **branching on the stop condition**, circuit breakers, cross-platform fallbacks with feature parity, backpressure, multi-tenant quotas, capacity planning |
| **D5 Model Selection & Optimisation (16.8%)** | [[06 Cost & Latency Optimization at Scale]] | From "pick the cheapest model that passes evals" to **cost models and forecasts**, routing cascades, cache diagnostics, per-tenant budgets, TTFT vs total latency |
| **D1 Agents & Workflows (14.7%)** | [[01 Advanced Agent Architecture & Orchestration]] (1.1–1.3) | From "workflow vs agent" to supervisor/worker failures, **durable execution** (checkpoints, resumability, idempotency), and evolving a *running* system based on production data |
| **D6 Prompt & Context Eng. (11.0%)** | 01 (1.4 context and memory) + 02 (2.4 retrieval and grounding, 2.3 prompt versioning) | From prompting techniques to **context policy** (compaction, context editing, memory, cache-safe instruction changes) and **stage-by-stage retrieval diagnosis** |
| **D8 Tools & MCP (10.6%)** | 02 (2.3 production MCP), 01 (1.4 large tool catalogs), [[07 Runtime Guardrails & Production Security]] (7.2 secure MCP) | From how tool use works to **operating** MCP servers: remote auth, schema versioning, gateways, allowlists, tool poisoning |
| **D7 Security & Safety (8.1%)** | 07 (**11%**) | From "know the lethal trifecta" to **layered runtime guardrails**, red-team design, OWASP / NIST, FP/FN tuning, workload identity, audit |
| **D3 Claude Code (3.1%)** | [[08 Agent Fleet Operations for Software Delivery]] (**10%**) | From configuring one Claude Code session to running **fleets**: parallel worktrees, AI code review in shadow mode, unattended runs, managed settings |
| **D4 Eval, Testing & Debugging (2.6%)** | 03 + [[04 Advanced Debugging & Incident Response]] + [[05 Evaluation Engineering & QA]] (**34% together**) | **The biggest jump.** From "validate the judge against humans" to calibrated judges, CI/CD eval gates, suite validity, SLOs, trace cohorts and incident response |

> **Bottom line:** on CCDV-F, Eval + Claude Code were under 6% of the exam. On CCDV-P, observability + debugging + evaluation are **34%**, and coding-agent fleets add **10%**. The CCDV-F heavyweights (Applications, Model Selection) are still there, but as operations problems, not API trivia.

---

## 3. Keep: assumed knowledge ✅
The guide won't ask you to recall these directly, but correct answers are built on them. Refresh them in [[15 Premium Cheat Sheet]] §12.

| From CCDV-F | Why it still matters on CCDV-P |
|---|---|
| `stop_reason` values (`max_tokens`, `refusal`, `tool_use`, `pause_turn`…) | Sample 1 turns on **telling them apart** in one retry path |
| Retryable (429/500/529) vs non-retryable (400/401/403/404/413) | The base of every fallback and circuit-breaker design (2.1) |
| The API is stateless; history lives in your app | Session persistence and resumability (1.2) assume it |
| Tool-use loop and `tool_result` pairing | Diagnosing harness vs model failures (4.1) |
| Prompt caching: stable prefix, TTLs, write vs read cost | Cache diagnostics and cache-safe instruction changes (1.4, 6.1) |
| Batch: ~50% cheaper, up to 24 h, `custom_id` | Batch vs real-time economics and the binding constraint (2.2, 6.1) |
| Model tiers, adaptive thinking and `effort` | Routing cascades and effort-level latency tuning (6.1, 6.2) |
| MCP primitives and transports | Remote MCP deployment and secure configuration (2.3, 7.2) |
| "Must-never rules live in code, not the prompt" | **The core of D7** and of Sample 3 |
| Lethal trifecta; untrusted content is data | Threat analysis and defense in depth (7.2) |
| CLAUDE.md guides, hooks and permissions enforce | Managed settings and hook-based policy (8.4, 7.1) |

---

## 4. Goes deeper 🔼
Same topic, but the question moves from "what is it" to "what do you do when it misbehaves at scale".

| Topic | CCDV-F level | CCDV-P level | Note |
|---|---|---|---|
| Retries and fallback | Retry transient errors with backoff; fallback model | Branch per failure class; circuit breaker; cross-region and cross-platform fallback **with feature parity** | [[02 Production Integration, Reliability & Knowledge Grounding]] |
| Rate limits | Know they exist; back off on 429 | Find the **binding constraint**; queues with backpressure; per-tenant quotas; capacity planning | 02 |
| Agents | Workflow vs agent; orchestrator-workers | Supervisor/worker failure modes, delegation boundaries, approval flows, durable state | [[01 Advanced Agent Architecture & Orchestration]] |
| Context | Context window, summarizing history | Compaction vs context editing vs memory; tool search for big catalogs; cache-safe edits | 01 |
| RAG | Basic retrieval and grounding | Agentic search vs RAG, hybrid search, reranking, chunking, **diagnosis by stage** | 02 |
| LLM judge | Use a rubric; validate against humans | **Calibration**, position and verbosity bias, inter-rater reliability, judge drift, gating authority | [[05 Evaluation Engineering & QA]] |
| Evals | Regression set on every change | CI/CD gates, release criteria, contamination, saturation, coverage gaps, online A/B | 05 |
| Cost | Cheapest model, caching, batch | Cost modeling and forecasting, cascades, cache diagnostics, per-tenant budgets | [[06 Cost & Latency Optimization at Scale]] |
| Latency | Streaming, smaller model | TTFT vs total latency profile; parallel tools; cache checkpoints; effort tuning | 06 |
| Security | Prompt injection, least privilege, keys server-side | Layered guardrails, sandboxing, FP/FN tuning, red teaming, tool and memory poisoning | [[07 Runtime Guardrails & Production Security]] |
| Claude Code | CLAUDE.md, hooks, skills, `-p` in CI | Parallel worktrees, merge strategy, fleet telemetry, unattended runs, org-wide governance | [[08 Agent Fleet Operations for Software Delivery]] |

---

## 5. New in Professional 🆕
Spend most of your study time here; Foundations barely touched these.

| Topic | What to know | Note |
|---|---|---|
| **SLIs, SLOs and alerting** | Quality, refusal, `max_tokens`, cost and cache-hit SLIs; error budgets; alerts on user-facing symptoms | [[03 Observability & Production Monitoring]] |
| **Distributed tracing for agents** | Spans per model call, tool call and subagent; token/cost metrics; prompt/model version tags | 03 |
| **Privacy-aware content capture** | ZDR and PII: keep metadata, redact or drop content | 03 |
| **Trace analysis at scale** | Head vs tail sampling; failure cohorts that no single trace shows | 03 |
| **Incident response** | Triage → mitigate → communicate → root cause → regression eval + monitoring + postmortem | [[04 Advanced Debugging & Incident Response]] |
| **Progressive delivery** | Prompt versioning; shadow → canary → % with rollback; model migration tests | 02 |
| **Multi-tenancy** | Quotas, isolation, cost allocation, per-tenant budgets | 02 · 06 |
| **Durable execution** | Checkpoints, resumability, idempotency keys, surviving model version changes | 01 |
| **Frameworks** | OWASP Top 10 for LLM Applications; NIST AI RMF and its Generative AI Profile | 07 |
| **Enterprise identity** | Workload identity federation instead of static keys; per-agent identity; audit logging | 07 |
| **AI code review operations** | Shadow mode, calibration against human review, then merge gating | 08 |
| **Unattended agents** | Goal-, schedule- and event-driven runs (e.g. CI incident first response) with escalation | 08 |
| **Platform differences** | First-party API vs cloud platforms: feature parity, model IDs, quotas, configuration parity | 02 |

---

## 6. Mindset shift: build and ship → operate
| Dimension | Foundations mindset | Professional mindset |
|---|---|---|
| Goal | Make it work correctly | Keep it **inside its SLOs** and prove it with data |
| Failure | Handle the error in code | **Classify** it, contain it, roll back, then write the regression eval |
| Cost | Pick a cheaper model or add caching | Model and forecast spend **at fleet scale**; enforce it **per tenant** |
| Quality | Run evals before release | Gate releases with **calibrated** evals; watch drift online after every model update |
| Security | Know the risks; keep secrets server-side | **Adversarial hardening**: assume injection succeeds and limit what it can reach |
| Change | Edit the prompt, ship it | Version it, canary it, keep a rollback ready |
| Claude Code | One developer, one session | **Fleets of coding agents** with verification, review and governance |

---

## 7. How answers change
Illustrative stems written for this vault (not real exam questions). The Foundations-style answer is often *true*, but on CCDV-P it is incomplete or a distractor.

| Stem (same situation) | Foundations-style answer | Professional-style answer |
|---|---|---|
| Requests fail at peak with 429s | Retry with exponential backoff and jitter | Find the binding limit; bounded queue with backpressure, per-tenant quotas, fallback that respects platform parity |
| Fallback responses are truncated | Raise `max_tokens` | **Branch the retry path by stop condition**; length stops get a bigger budget, refusals go to a safety path |
| Costs doubled this quarter | Switch to a cheaper model; add caching | Build a cost model from usage data by feature and tenant; route via a cascade; diagnose cache misses; enforce per-tenant budgets |
| Quality seems worse after a model update | Re-run the eval set | Mitigate (pin or roll back), confirm with drift SLIs and cohorts, then add regression cases and monitoring |
| An LLM judge passes every release | Improve the rubric | Randomize order, re-measure agreement with human labels, **remove gating authority** until calibrated |
| Agent reads untrusted email and can send email | Tell it in the system prompt to ignore embedded instructions | Recipient allowlist or human approval on the send tool + data access scoped to the case |
| Agent loses its place on long tasks | Summarize the history | Checkpoint and resume from durable state; compaction or context editing; persistent memory |
| Team wants Claude Code to review all PRs | Run `claude -p` in CI | Start the AI reviewer in **shadow mode**, calibrate against human review, then gate; design what humans always review |

---

## 8. Study priorities (given you know Foundations)
| Priority | What | Why |
|---|---|---|
| 🔥 1 | [[05 Evaluation Engineering & QA]] + [[03 Observability & Production Monitoring]] + [[04 Advanced Debugging & Incident Response]] | 34% of the exam and under 3% on CCDV-F: your biggest gap |
| 🔥 2 | [[02 Production Integration, Reliability & Knowledge Grounding]] | 20%, the largest domain; Sample 1 lives here |
| 🔥 3 | [[01 Advanced Agent Architecture & Orchestration]] | 17%; durable execution and context policy are new |
| 4 | [[07 Runtime Guardrails & Production Security]] | You know the trifecta; learn layered guardrails, frameworks and identity |
| 5 | [[08 Agent Fleet Operations for Software Delivery]] | New operating model for Claude Code |
| 6 | [[06 Cost & Latency Optimization at Scale]] | Strongest overlap with CCDV-F D5; review cost modeling and TTFT vs total latency |

---

## ✅ Self-check
1. Which CCDV-F domain grows from 2.6% into three CCDV-P domains totaling 34%?
2. Why is "retry with exponential backoff" an incomplete answer to Sample 1?
3. Name two things you must do before an LLM judge may gate releases.
4. What three conditions make up the high-risk combination, and which control breaks it deterministically?
5. During an incident, what comes before root-cause analysis, and what must come after?
→ Then test yourself in [[12 Practice Exam]].
