---
tags: [ccdv-p, cheat-sheet, premium]
---
# 15 Premium Cheat Sheet — CCDV-P (Developer Professional) ⭐
Back: [[00 Home]] · Quick facts: [[10 Cheat Sheet]] · Traps: [[09 Anti-Patterns & Distractors]] · Coming from Foundations: [[16 Foundations vs Professional]]

> [!tip] How to use this note (≈ 75–90 min)
> 1. **§1–§3**: format, golden rules and question-stem signals → 15 min
> 2. **§4–§11**: the 8 domains (official numbering). Prioritise **D2 → D1 → D3/D5 → D7 → D4/D8 → D6** → 50 min
> 3. **§12–§15**: Foundations refresher, official samples, distractors and checklist → 20 min
> Exam morning: only §2, §3 and §13.

> [!info] Source
> Structure, domains, weights and skills come from the **official CCDV-P exam guide, v1.0 (effective November 2026)**. The guide does not number skills; the 1.1–8.4 numbering is this vault's, in the guide's order. Explanations and examples are study material, not guide text: check them against docs.claude.com. Per the guide, **Foundations scope is assumed knowledge** (§12). Secondary sources say the December 2026 guide refresh leaves Developer Professional on v1.0; this is not confirmed by Anthropic, so verify on the Partner Academy page.

---

## 1. The exam in 30 seconds
| Fact | Value |
|---|---|
| Code | **CCDV-P**: Claude Certified Developer – Professional |
| Items | **70**: **60 scored** + **10 unscored** (not identified, so answer every item with the same care) |
| Format | Scenario-based multiple-choice and multiple-response; each item states how many to select |
| Time | **120 min** → ≈ **1 min 43 s per item** (tighter than Foundations) |
| Pass mark | **Scaled 720** on a 100–1,000 scale; criterion-referenced (set by a standard-setting study, not a curve against other candidates) |
| Price · delivery | **$175 USD** per attempt · proctored online (OnVUE) and/or at a Pearson test center |
| Prerequisites | None. CCDV-F is recommended, not required, but its scope is **assumed** |
| Score report | Pass/fail + scaled score + **percent-correct per domain** (domain percentages don't decide pass/fail) |
| Validity | **12 months** · renew with a free, non-proctored assessment on Anthropic Partner Academy **before** expiry; if it lapses, retake the full exam at full fee |
| Retakes | Wait **14 / 30 / 90 days** after the 1st / 2nd / 3rd fail · max **4 attempts** per rolling 12 months · fee per attempt |
| Reschedule / cancel | OnVUE up to **1 h** before · test center up to **48 h** before |

**Exam mindset:** this exam is not about *building*. It is about **operating in production**: SLOs, incidents, spend per tenant, adversarial hardening and fleets of coding agents.

**Expected scored items per domain** (60 × weight):
| # | Domain | Weight | ≈ Items | Detail |
|---|---|---|---|---|
| 1 | Advanced Agent Architecture & Orchestration | 17% | **10** | [[01 Advanced Agent Architecture & Orchestration]] |
| 2 | Production Integration, Reliability & Knowledge Grounding | **20%** | **12** | [[02 Production Integration, Reliability & Knowledge Grounding]] |
| 3 | Observability & Production Monitoring | 12% | **7** | [[03 Observability & Production Monitoring]] |
| 4 | Advanced Debugging & Incident Response | 10% | **6** | [[04 Advanced Debugging & Incident Response]] |
| 5 | Evaluation Engineering & QA | 12% | **7** | [[05 Evaluation Engineering & QA]] |
| 6 | Cost & Latency Optimization at Scale | 8% | **5** | [[06 Cost & Latency Optimization at Scale]] |
| 7 | Runtime Guardrails & Production Security | 11% | **7** | [[07 Runtime Guardrails & Production Security]] |
| 8 | Agent Fleet Operations for Software Delivery | 10% | **6** | [[08 Agent Fleet Operations for Software Delivery]] |

> D1 + D2 = **37%**. Observability + Evals + Debugging = **34%**: the exam rewards **measuring, diagnosing and operating**.

---

## 2. The 14 golden rules of Professional
1. **Classify the failure before reacting.** Rate limit, length cut-off, refusal and context-window limit are **different classes**, each with its own handling. One retry path for everything is a design bug.
2. **Deterministic controls live outside the model** for anything irreversible: allowlists, human approval, hooks, least privilege. A stricter prompt **is not a security boundary**.
3. **Break the lethal trifecta**: private data + untrusted input + an outbound channel. Remove or control at least one leg.
4. **Never give release-blocking power to an uncalibrated judge.** First control for bias (randomize order), measure agreement with human labels, and only then use it as a gate.
5. **Measure before you change.** Decide with traces, failure cohorts and cost and quality data, not with intuition or a single trace.
6. **Roll out progressively:** shadow → canary → growing % **with rollback**. This applies to prompts, models, MCP tools and AI reviewers.
7. **In an incident, mitigate first** (rollback, fallback, flag) and look for the root cause **afterwards**. Close the loop with a **regression eval + new monitoring + postmortem**.
8. **Durable execution:** checkpoints, persistent sessions, resumability and **idempotent** tools, so the agent survives restarts and model version changes.
9. **Context is finite:** compaction and context editing, persistent memory, tool catalogs kept out of context (tool search), and instruction changes that **don't break the cache**.
10. **Find the constraint that actually binds**: rate limit, token throughput, batch economics or latency. Optimize that one and not another.
11. **Isolate tenants, agents and environments**: per-tenant quotas, sandboxes without production access, isolated worktrees for parallel agents.
12. **Identity without static secrets:** workload identity federation, short-lived credentials, a distinct identity for each agent, and an audit log.
13. **An AI reviewer starts in shadow mode** and is calibrated against human review before it blocks merges. Human oversight is designed, not assumed.
14. **Metrics depend on the task type:** extraction, generation, agentic and retrieval-grounded tasks are each measured differently.

---

## 3. Question-stem signal → likely answer
| If the stem says… | Think… |
|---|---|
| "same retry for every error", "cost rose after the fallback kicked in" | **Branch on the stop condition / error type** |
| `max_tokens` / truncated responses on the fallback | **Raise the output budget or continue**; retrying the same request repeats the cut-off |
| "the model declined", refusal | **Safety-handling path**, not a blind retry on another model |
| 429 / 529 at peak load | **Backoff + jitter, bounded queue with backpressure, fallback** across model, region or platform |
| "fall back to Bedrock / Vertex" | **Per-platform feature parity** (model IDs, beta features, quotas) |
| "many tenants", "one tenant eats the quota" | **Per-tenant quotas and isolation**, per-tenant budget at the gateway |
| "migrate to a new model" | **Migration tests with the eval suite**, progressive rollout and rollback |
| "change an MCP tool's schema" | **Version tools/schemas**, additive changes, rollout with rollback |
| "answers not grounded in the sources", "it makes things up" | **Stage-by-stage retrieval diagnosis**, citations, declared uncertainty |
| "exact IDs, codes or terms aren't retrieved" | **Hybrid search** (keyword/BM25 + embeddings) + **reranking** |
| "code, fast-changing data, multi-hop questions" | **Agentic search** rather than precomputed RAG |
| "we can't see what happened inside the agent" | **Distributed traces** of the loop and tool calls, structured logs |
| "zero-data-retention", "sensitive data in traces" | **Configured content capture**: metadata yes, content redacted or not captured |
| "quality is slowly dropping", "after the model update" | **Drift detection** with quality SLIs + alerts |
| "a failure you can't see in any single trace" | **Cohort analysis** with aggregation and sampling |
| "the judge approves everything", "always picks the first one" | **Position bias** → randomize order, recalibrate, remove its gating authority |
| "the suite always scores 100%" | **Saturation** → harder cases; watch for contamination and coverage gaps |
| "measure quality on real traffic" | **Online evaluation**: sampling, A/B, feedback |
| "high TTFT" vs "high total latency" | TTFT → streaming, prefix caching · total → parallel tools, lower `effort`, shorter output, smaller model |
| "cost spiked", "forecast spend" | **Cost model** from usage data → routing/cascade, caching, batch, budgets |
| "low cache hit rate" | **Cache diagnostics**: changing prefix, tool order, TTL, minimum length, breakpoints |
| "ticket / email / web page with hidden instructions" + "can send" | **Recipient allowlist or human approval + narrowly scoped data access** |
| "static API key in the pipeline" | **Workload identity federation** |
| "10 coding agents in parallel" | **Isolated worktrees**, task decomposition, merge strategy |
| "humans can't keep up with reviews" | **AI reviewer in shadow mode**, calibrated, then a gate, with human oversight |
| "nightly agent", "responds to CI failures" | **Unattended operation**: checkpoints, notification and escalation |
| "standardize Claude Code across the company" | **Managed settings**, MCP allowlist, telemetry, gateway and Skills governance |

---

## 4. Domain 1 — Advanced Agent Architecture & Orchestration (17%)
Detail: [[01 Advanced Agent Architecture & Orchestration]]
**Skills:** multi-agent orchestration · durable execution and state management · architecture selection at scale · context and memory architecture.

### 4.1 Multi-agent orchestration (1.1)
- **Supervisor/workers:** the supervisor decomposes, delegates, merges results and decides. Workers have **isolated context**, their own tools and prompt, and return **structured summaries**, not raw dumps.
- **Parallel subagent dispatch** when subtasks are independent. If there are dependencies, run them in sequence.
- **Delegation and context-isolation boundaries:** what each agent decides, which tools it has and what context it receives. Pass the minimum it needs.
- **Inter-agent communication:** handoffs with a defined structure (goal, constraints, output format, "done" criteria).
- **Human-in-the-loop and approval flows** at the risk points, not at every step.
- **Inter-agent failures:** ambiguous delegation, duplicated work, contradictory results, errors that propagate, context lost in the handoff, endless delegation. Mitigate with clear contracts, validation of every output, caps, and per-agent traces.

### 4.2 Durable execution and state (1.2)
- **Session persistence** outside the process (DB or store), **checkpoints** after each step or tool call, **resume** from the last checkpoint.
- **Idempotent tools** (idempotency keys): resuming must not duplicate side effects.
- **Survive interruption, restart and model version change:** pin the model version per session, or migrate it with evals. State must be portable (history, memory, plan).
- **Memory architecture:** working context (short term) · summaries / episodes · persistent memory (files, DB, memory tool) retrieved on demand.

### 4.3 Architecture selection at scale (1.3)
- Decide with **production data** (cost, reliability, quality), not fashion.
- **Agent → workflow** when the paths have become predictable: cheaper, more reliable, easier to debug.
- **Workflow → agent** when unpredictable subtasks appear and the data show the workflow failing.
- Choose the **harness or framework** (Agent SDK, Claude Managed Agents, your own loop) and set **reusable-pattern standards** for the team.

### 4.4 Context and memory in long-running agents (1.4)
| Problem | Policy |
|---|---|
| Approaching the context limit | **Compaction** (summarize history) / **context editing** (clear old tool results) |
| Information to remember across sessions | External **persistent memory** |
| Instructions must change mid-conversation | **Do it cache-safely**: add the instruction in a new message instead of editing the system prompt or the cached prefix |
| Huge tool catalog | **Tool search / deferred tool loading**: only relevant tool definitions enter context; programmatic tool calling keeps bulky intermediate results out of context |
| Cost ceiling | Compact earlier, use subagents with isolated context, retrieve instead of loading everything |

⚠️ **Traps:** multi-agent "just because" · a supervisor that receives raw dumps · resuming without idempotency · editing the system prompt mid-session (invalidates the cache) · putting 200 tools in every request.

---

## 5. Domain 2 — Production Integration, Reliability & Knowledge Grounding (20%) 🔥
Detail: [[02 Production Integration, Reliability & Knowledge Grounding]]
**Skills:** reliability engineering · scale and throughput management · production MCP and change management · retrieval and knowledge grounding at scale.

### 5.1 Reliability engineering (2.1)
| Signal | Class | Correct handling |
|---|---|---|
| **429** rate limit / **529** overloaded / **500** | Transient | Exponential backoff + jitter, honour `retry-after`, **circuit breaker**, fallback across model, region or platform |
| `stop_reason: "max_tokens"` | Length cut-off | **Raise the output budget** or continue; an identical retry reproduces the cut-off |
| `stop_reason: "refusal"` | Safety refusal | **Safety-handling path**: message, escalation or review. No blind retry |
| Context-window stop (e.g. `stop_reason: "model_context_window_exceeded"`) | Context full | Compact or trim, retrieve less, use a model with a larger window |
| 400 / 401 / 403 / 404 / 413 | Request error | Don't retry: fix the request |

```text
on response or error:
  rate limit / overloaded  → back off with jitter, retry, then fall back
  stop = max_tokens        → raise the output budget or continue the turn
  stop = refusal           → route to the safety-handling path (no retry)
  context window exceeded  → compact / trim, then resend
  other 4xx                → fail fast, fix the request
```
- **Circuit breaker:** after N consecutive failures, stop calling for a while and degrade. Prevents retry storms.
- **Graceful degradation:** cached answer, smaller model, reduced functionality, or an honest message.
- **Cross-model / cross-region / cross-platform fallbacks** (first-party API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry) **respecting feature parity**: not every feature or beta is available on every platform, and model IDs and quotas differ.
- More retries **amplify** cost and load when the failure isn't transient.

### 5.2 Scale and throughput (2.2)
- **Limits:** requests per minute, input tokens per minute and output tokens per minute. Identify **which one binds** (rate limits, token throughput or batch economics).
- **Queueing and backpressure:** bounded queues, concurrency limits, shed or defer load rather than taking the service down.
- **Batch** for latency-tolerant work (~50% cheaper, up to 24 h). Real time only where someone is waiting.
- **Multi-tenant:** per-tenant quotas, isolation (workspaces or keys per tenant), prioritization and cost allocation.
- **Capacity planning:** forecast tokens and RPM from traffic, keep headroom, request limit increases ahead of time.

### 5.3 Production MCP and change management (2.3)
- **Remote MCP:** Streamable HTTP + **OAuth** with minimal scopes; managed deployment and authentication.
- **Version tools and schemas:** additive or backward-compatible changes. A breaking change ships as a new version or new name, with deprecation.
- **Model migration:** run the **eval suite** against the new model, look for **breaking behavior changes** (format, tool use, refusals, length) and roll out progressively.
- **Platform-specific configuration parity** and a central **gateway/routing** architecture (one place for auth, quotas, logging and fallback).
- **Version prompts** like code (registry + version ID on every trace).
- **Progressive rollout with rollback:** shadow → canary → % → 100%, with abort criteria defined in advance.

### 5.4 Retrieval and grounding at scale (2.4)
| Option | When |
|---|---|
| **RAG** (embedding index) | Large, stable corpus; fast, cheap queries |
| **Agentic search** (the model searches and iterates with tools) | Code, changing data, multi-hop questions. More accurate but slower and costlier |
| **Hybrid** (keyword/BM25 + vectors) | Exact terms, IDs and acronyms that embeddings miss |
| **Reranking** | Improve precision of the top-k before passing it to the model |
- **Chunking:** size, overlap, cuts that respect document structure, context prepended to each chunk. **Embeddings** suited to the domain.
- **Grounding:** **cite the source**, **declare uncertainty** ("not stated in the sources"), **confidence signals**.
- **Diagnose by stage:** is the document indexed? → is it retrieved (recall@k)? → is it ranked high enough? → does it fit in context? → does the model use it faithfully (groundedness)? Fix the **stage** that fails, not the prompt by default.

⚠️ **Traps:** a single retry path · more retries as the fix · sending all traffic to the fallback permanently · disabling the fallback · migrating models without evals · unversioned breaking schema changes · blaming the model for a retrieval failure.

---

## 6. Domain 3 — Observability & Production Monitoring (12%)
Detail: [[03 Observability & Production Monitoring]]
**Skills:** telemetry and instrumentation · production monitoring and alerting · trace analysis at scale.

### 6.1 Instrumentation (3.1)
- **Distributed traces:** one span per model call, per tool call and per subagent, with correlation IDs (including the API `request-id`).
- **Token and cost metrics** per request, feature, tenant and prompt/model version (input, output, cache read and cache write).
- **Cache-performance diagnostics:** hit rate from `cache_read_input_tokens` vs `cache_creation_input_tokens` vs regular input tokens.
- **Grounding and reasoning traceability:** which sources were retrieved and cited, what the agent decided and why.
- **Structured log events** (JSON): prompt version, model, `stop_reason`, tool, latency, error.
- **Content capture under privacy constraints:** with **zero-data-retention** or PII, keep metadata and redact or exclude content. Observability must not break the privacy commitment.

### 6.2 Monitoring and alerting (3.2)
- **Typical SLIs:** availability · error rate · latency (TTFT and total, p50/p95/p99) · `max_tokens` rate · refusal rate · groundedness or quality score · cost per request or task · cache hit rate · agent task success rate.
- **SLOs** on those SLIs, with an error budget. **Alerts** fire on user-facing symptoms, not noise.
- **Dashboards** with token and cost telemetry.
- **Quality drift and behavioral regressions**, especially **after a model update**. Also detect **anomalous usage** (spikes, abuse, a tenant off pattern).

### 6.3 Trace analysis at scale (3.3)
- **Sampling:** head-based is cheap but can miss rare failures; tail-based keeps errors and slow cases.
- **Aggregation and failure cohorts:** group by model, prompt version, tenant, tool, input length or language to find **systemic issues** that no single trace shows.

⚠️ **Traps:** debugging from one trace · storing full prompts under ZDR or PII · alerts with no SLO · tracking only latency and errors, not quality or cost · not tagging the prompt/model version.

---

## 7. Domain 4 — Advanced Debugging & Incident Response (10%)
Detail: [[04 Advanced Debugging & Incident Response]]
**Skills:** complex failure diagnosis · incident response and learning loops.

### 7.1 Diagnosis (4.1)
Isolate the **origin**: **model output** · **agent harness** (loop, history, parsing, retries) · **tools** (errors, bad data, timeouts) · **data** (retrieval, context).
- **Multi-turn:** state that carries over, history resent incorrectly, buried instructions.
- **Multi-agent:** incomplete handoffs, lost context, propagated errors.
- **Non-deterministic:** reproduce with several samples and measure **rates**; compare cohorts.
- **Refusals are a failure class** of their own (prompt? content? false positive?).
- **Retrieval-grounding failures:** diagnose by stage (§5.4).

### 7.2 Incident response (4.2)
1. **Triage:** scope, severity, since when, what changed (deploy, model, prompt, data, provider).
2. **Mitigate first:** roll back the prompt or model, feature flag, fallback, throttle traffic.
3. **Communicate:** stakeholders and users, status and updates.
4. **Root cause** with traces and cohorts.
5. **Learn:** turn the incident into **regression evals**, **more monitoring coverage** and a blameless **postmortem** with action items.

⚠️ **Traps:** hunting the root cause while the system is still broken · changing several things at once · closing without a regression eval · assuming everything is "the model's fault".

---

## 8. Domain 5 — Evaluation Engineering & QA (12%)
Detail: [[05 Evaluation Engineering & QA]]
**Skills:** evaluation system design · LLM-as-judge engineering · online quality measurement.

### 8.1 Offline eval design (5.1)
- **Golden sets** (representative and edge cases with expected answers) · **regression suites** (include every past incident) · **behavioral checks** (format, refusals, tool use).
- **CI/CD eval gates** and **release criteria** defined in advance for prompt, model and agent changes.
- **Retrieval metrics:** precision and recall@k · **groundedness** (is what was said supported by the sources?).
- **Suite validity over time:**
  - **Contamination:** eval cases leak into prompts or examples → inflated results.
  - **Saturation:** everything passes → the suite no longer discriminates; add harder cases.
  - **Coverage gaps:** add real production failures and new segments.

### 8.2 LLM-as-judge (5.2)
- **Calibrate against human-labeled data** before trusting it.
- **Rubric:** specific, with anchors (what a 1 looks like, what a 5 looks like).
- **Biases:** **position** (prefers the first response) → randomize or swap the order · verbosity · self-preference.
- **Inter-rater reliability:** judge–human and human–human agreement (e.g. Cohen's kappa).
- **Judge drift across model versions:** pin the judge version and recalibrate when you change it.
- An unreliable judge **must not hold gating authority** until agreement is acceptable.

### 8.3 Online quality (5.3)
- **Live-traffic sampling**, **A/B tests**, **feedback loops** (thumbs, edits, escalations).
- **Metric matched to task type:**

| Task | Metric |
|---|---|
| Extraction | Exact match / per-field F1, schema validity |
| Generation | Rubric scored by a calibrated judge, preference |
| Agentic | Task success rate, steps, cost and time per task |
| Retrieval-grounded | Groundedness, citation accuracy, retrieval precision |

⚠️ **Traps:** switching to a "bigger" judge instead of calibrating · lowering a gate threshold without calibration · changing the scoring format as the first step · a suite that never fails · one metric for every task type.

---

## 9. Domain 6 — Cost & Latency Optimization at Scale (8%)
Detail: [[06 Cost & Latency Optimization at Scale]]
**Skills:** cost architecture at scale · latency engineering.

### 9.1 Fleet cost (6.1)
- **Cost modeling and forecasting** from usage data: tokens × price, separating input, output, cache read and cache write, per feature and tenant.
- **Routing and cascades** across the model family: Haiku → Sonnet → Opus. Start cheap and escalate when validation fails or confidence is low.
- **Caching strategy and diagnostics:** stable prefix (tools → system → messages), breakpoints, 5-min or 1-h TTL. Typical miss causes: a changing prefix, non-deterministic tool order, expired TTL, a prefix below the minimum cacheable length.
- **Batch vs real-time economics:** batch ≈ 50% cheaper when the task tolerates latency.
- **Per-tenant budgets** enforced at the gateway: quotas, caps and spend alerts.

### 9.2 Latency (6.2)
| Problem | Levers |
|---|---|
| High **TTFT** (slow to start) | **Streaming**, **prefix caching / cache checkpoints** (less input processing), shorter prompt, smaller model |
| High **total latency** | **Parallel tool execution**, **lower `effort`** (less reasoning), shorter output, smaller model, fewer agent steps |
- Streaming improves **perceived** latency, not total latency.
- Batch makes latency **worse**.

⚠️ **Traps:** optimizing without a cost model · Opus for everything · disabling caching "because writes cost more" · confusing TTFT with total latency.

---

## 10. Domain 7 — Runtime Guardrails & Production Security (11%)
Detail: [[07 Runtime Guardrails & Production Security]]
**Skills:** runtime guardrail systems · threat defense and adversarial testing for agentic systems · identity, secrets and audit at scale.

### 10.1 Layered guardrails, sized to the risk profile (7.1)
- **Input and output filtering** · **PII redactors** · **hook-based policy enforcement** (block before the tool call runs).
- **Destructive-action prevention** and **deterministic enforcement for irreversible actions** (allowlists, limits in code).
- **Sandboxing** that grants tool and web access **without exposing production** (controlled egress, no production credentials).
- Human **approval gates**.
- **Refusal handling and safety fallbacks.**
- **False-positive / false-negative tuning:** measure both; the threshold depends on risk. Too strict breaks UX; too loose lets harm through.

### 10.2 Threats to tool-using agents (7.2)
- **Prompt injection**, direct and indirect (tickets, emails, web pages, tool results).
- **Tool poisoning** (malicious tool descriptions or MCP servers) and **memory poisoning** (contaminated persistent memory).
- **Exfiltration paths:** email, URLs carrying data, markdown images, web fetch, write tools.
- **Unsafe autonomy:** broad permissions without oversight.
- **High-risk combination:** private data access + untrusted input + external communication.
- **Mitigations:** defense in depth, **red-team exercise design**, **secure MCP configuration** (server allowlist, pinned versions, reviewed descriptions, OAuth with minimal scopes).
- **Frameworks the guide cites:**
  - **OWASP Top 10 for LLM Applications** (2025 list): prompt injection, sensitive information disclosure, supply chain, data and model poisoning, improper output handling, excessive agency, system prompt leakage, vector and embedding weaknesses, misinformation, unbounded consumption.
  - **NIST AI RMF:** functions Govern · Map · Measure · Manage, plus its **Generative AI Profile**.

### 10.3 Identity, secrets and audit (7.3)
- A **distinct identity for each agent** (not the user's, not a shared account).
- **Workload identity federation** instead of **static API keys**: short-lived credentials issued to the workload.
- Credential and secrets management (secret manager, rotation) · **least-privilege tool permissioning**.
- **Audit logging** of security-relevant agent actions.

⚠️ **Traps:** "strengthen the system prompt" as the main control · logging only (detects, doesn't prevent) · lowering `effort` so the agent "obeys the injection less" · static keys in CI · a sandbox holding production credentials.

---

## 11. Domain 8 — Agent Fleet Operations for Software Delivery (10%)
Detail: [[08 Agent Fleet Operations for Software Delivery]]
**Skills:** parallel agent orchestration for engineering work · verification and AI code review operations · unattended and event-driven agent operations · organization-wide coding agent configuration.

### 11.1 Parallel agents (8.1)
- Each agent in an **isolated git worktree**. Decompose the work into **independent** tasks (by module or file).
- **Merge and conflict strategy:** split by code area, integrate sequentially, run integration tests after each merge.
- **Fleet-level failure modes from fleet telemetry:** if many agents fail the same way, the problem is shared (environment, dependencies, instructions). Also watch for repeated conflicts, duplicated work and runaway cost.

### 11.2 Verification and AI code review (8.2)
- When generation outpaces review: **automated verification** (tests, linters, type checks) + an **AI reviewer**.
- **The AI reviewer starts in shadow mode:** it comments but doesn't block. It is **calibrated against human review** before it gates merges.
- **Human oversight is designed:** decide what a human always reviews (security, architecture, high-risk areas).

### 11.3 Unattended and event-driven operation (8.3)
- Agents that run **toward a goal**, **on a schedule** or **as event-driven responders** (e.g. first response to a CI/CD failure).
- They need **checkpoints**, **notification** and **escalation** to humans, scoped permissions, and time and cost caps.
- Headless Claude Code in pipelines: `claude -p "..." --output-format json`.

### 11.4 Organization-wide configuration (8.4)
- **Managed settings and policies** (highest precedence), **MCP allowlists**, **telemetry** (e.g. OpenTelemetry), **gateway routing**.
- **Governance:** a quality and safety bar for sharing prompts, **Skills**, plugins and **MCP servers** across teams (review, versioning, an owner).

⚠️ **Traps:** several agents in the same checkout · an AI reviewer blocking merges from day one · an unattended agent with no escalation or cap · every team with its own config and no governance.

---

## 12. Foundations refresher (assumed; express review)
| Topic | Know it cold |
|---|---|
| Request | Required: `model`, `max_tokens`, `messages` · `system` is top-level · the API is **stateless** |
| `stop_reason` | `end_turn` · `max_tokens` (truncated) · `stop_sequence` · `tool_use` · `pause_turn` · `refusal` |
| Retry | **429, 500, 529** with backoff + jitter · **never** 400/401/403/404/413 · SDKs retry **2** times by default |
| Tool use | `tool_use` → **you** run it → `tool_result` in the next **user** message, first in the content, one per `tool_use_id`; parallel results go together · `tool_choice`: `auto` / `any` / `tool` / `none` |
| Structured output | Tool with a schema + forced `tool_choice` + validate + retry with the error |
| Caching | Stable prefix: tools → system → messages · write ≈ 1.25× (5 min) / 2× (1 h) · read ≈ 0.1× · any change in the prefix = miss |
| Batch | ~50% cheaper · up to 24 h · 100,000 requests / 256 MB per batch · match by `custom_id` |
| Thinking | 4.7+ / 5.x models: `thinking: {type: "adaptive"}` + `output_config.effort` · older models: `budget_tokens` ≥ 1024 and < `max_tokens` · billed as output |
| Patterns | Chaining · routing · parallelization (sectioning/voting) · orchestrator-workers · evaluator-optimizer |
| MCP | Tools = model-controlled · Resources = app-controlled · Prompts = user-controlled · stdio (local) / Streamable HTTP + OAuth (remote) |
| Claude Code | CLAUDE.md guides · hooks and permissions **enforce** · Skills load on demand · subagents isolate · `claude -p` for CI |
| Models | Haiku (volume) · Sonnet (default) · Opus (hardest work) · the cheapest one that passes your evals |

Detail: the CCDV-F (Developer Foundations) vault, its Premium Cheat Sheet and domain notes. Side-by-side comparison: [[16 Foundations vs Professional]].

---

## 13. The 3 official sample questions: what they teach
| Sample | Scenario (summarized) | Correct answer | Lesson |
|---|---|---|---|
| **D2** | A fallback policy retries every failure against a second model with exponential backoff. After a model update, cost spikes and fallback responses are short. Traces show three stop conditions in one retry path: rate limits, max-output-length stops, model declines | **Branch on the stop condition**: back off and retry rate limits, raise the output budget on length stops, route declines to a safety-handling path | More retries, permanently rerouting to the fallback model, or disabling the fallback **don't classify** the problem. Root cause: one undifferentiated retry path |
| **D5** | A pairwise LLM judge gates prompt releases. Every candidate passes for weeks while user quality stays flat; the judge agrees with humans only slightly above 50% and favours whichever response appears first | **Randomize the order, re-measure agreement against human labels, and withhold gating authority** until agreement is acceptable | Switching to absolute rubric scoring, a bigger judge model, or a lower pass threshold don't come **first**: calibrate first |
| **D7** | A support agent reads tickets (untrusted), has CRM access (private data) and can send email (external comms). A red team shows hidden ticket instructions exfiltrating another customer's record, even though the system prompt already says to ignore ticket instructions | **Recipient allowlisting or human approval on the email tool + CRM access scoped to the ticket's own account** | Stronger prompt = not enforceable · lower effort = doesn't remove the capability · logging = detects, doesn't prevent |

> **Pattern:** the right answer **attacks the cause with a verifiable control**. Distractors "do more of the same", "swap one problem for another" or "only observe".

---

## 14. How to eliminate distractors in Professional
> [!example] Eliminate first the option that…
> - **Does more of the same:** more retries, more context, a bigger model, a stricter prompt.
> - **Swaps one problem for another:** turn off the fallback, send all traffic to the other model, disable caching.
> - **Only observes:** "log it and review later" when the stem asks you to **prevent**.
> - **Trusts the model** with security, permissions or idempotency.
> - **Grants uncalibrated authority:** a judge or AI reviewer blocking from day one.
> - **Changes everything at once:** migrating the model or prompt to 100% with no canary, evals or rollback.
> - **Decides without data:** optimizing cost or latency without measuring the real constraint.
> - **Breaks privacy to observe:** logging full content under ZDR or PII.
> - **Hunts the root cause before mitigating** in the middle of an incident.
>
> If two options look right, pick the one that is **deterministic, specific to the failure class, and reversible**.

**Multiple-response items:** count how many are asked for and judge each option on its own as true or false.
**Time:** ≈ 1:43 per item. Flag and move on at 2–3 min; keep ~15 min for flagged items; leave nothing blank (the 10 unscored items can't be told apart).

---

## 15. Final checklist
**The night before**
- [ ] Read §2 (golden rules) and §3 (signals) twice
- [ ] Reviewed the 3 official samples (§13) and their pattern
- [ ] Clear on: SLIs (§6.2), judge biases (§8.2), failure classification (§5.1) and the lethal trifecta (§10.2)
- [ ] Express Foundations review (§12)
- [ ] Skimmed [[09 Anti-Patterns & Distractors]] and [[10 Cheat Sheet]]
- [ ] Checked the appointment: time, name identical to the ID document. If online (OnVUE): camera, clear desk and system test
- [ ] Sleep 7–8 h 😴 (no new material)

**Exam morning**
- [ ] Only §2, §3 and §13
- [ ] Log in or arrive 30 min early
- [ ] Mantra: **classify · control outside the model · calibrate before trusting · roll out gradually with rollback · mitigate, then learn**

Then test yourself: [[11 Flashcards]] · [[12 Practice Exam]].
