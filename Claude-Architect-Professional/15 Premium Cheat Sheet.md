---
tags: [ccar-p, cheat-sheet, premium]
---
# 15 Premium Cheat Sheet — CCAR-P (Architect Professional) ⭐
Back: [[00 Home]] · Quick facts: [[10 Cheat Sheet]] · Traps: [[09 Anti-Patterns & Distractors]] · Artifacts: [[08 Artifact Review Playbook]] · Coming from Foundations: [[16 Foundations vs Professional]]

> [!tip] How to use this note (≈ 80–95 min)
> 1. **§1–§3**: format, golden rules and question-stem signals → 15 min
> 2. **§4–§10**: the 7 domains, every skill (vault numbering 1.1–7.3). Prioritise **D3 → D1 → D4 → D5 → D2 → D7 → D6** → 55 min
> 3. **§11–§15**: Foundations refresher, official samples, distractors, artifact reading and checklist → 20 min
> Exam morning: only §2, §3, §12 and §13.

> [!info] Source
> Domains, weights, skill names and sample questions come from the **official CCAR-P exam guide, v1.1 (effective 7 December 2026)**. The guide does not number skills; the 1.1–7.3 numbering (39 skills: 6 · 6 · 8 · 7 · 6 · 3 · 3) is this vault's, in guide order. Explanations, examples and product details are study material, not guide text: check them against the official docs. Per the guide, **CCAR-F scope is assumed knowledge** (§11).
> **v1.0 (July 2026) → v1.1 (December 2026):** the document-control table says "revised objectives, descriptions, and sample items". Per secondary sources (not confirmed by Anthropic), v1.0 forms had **63 items** and weights D1 17 · D2 13 · D3 19 · D4 16 · D5 **14** · D6 **14** · D7 7, and named **GDPR, HIPAA and FedRAMP**. v1.1: **70 items** (60 scored), weights 18 · 13 · **21** · 17 · 16 · **7** · 8, and **no named regulations**: compliance is tested as **architectural controls** that evidence an obligation (§8.5). If you studied from v1.0 material, move time from D6 to D3–D5.

---

## 1. The exam in 30 seconds
| Fact | Value |
|---|---|
| Code | **CCAR-P**: Claude Certified Architect – Professional |
| Items | **70**: **60 scored** + **10 unscored** (not identified, mixed in, so treat every item as scored) |
| Format | Scenario-based multiple-choice; **each item states how many responses to select** |
| Time | **120 min** → ≈ **1 min 43 s per item** |
| Pass mark | **Scaled 720** on 100–1,000; criterion-referenced, set by a standard-setting study (not a curve, not a fixed %) |
| Price · delivery | **$175 USD** (price reflects any partner discount) · online proctored (OnVUE) and/or Pearson test center |
| Prerequisites | None. CCAR-F recommended, and its scope is **assumed** |
| Score report | Pass/fail + scaled score + **percent-correct per domain** (domain % doesn't decide pass/fail) |
| Validity | **12 months** · on-time renewal = free non-proctored assessment on Partner Academy · lapsed → full exam, full fee · a significant content change may require a full retake |
| Retakes | Wait **14 / 30 / 90 days** after the 1st / 2nd / 3rd fail · max **4 attempts** per rolling 12 months · fee per attempt |
| Reschedule / cancel | OnVUE up to **1 h** before · test center up to **48 h** before · appeals within **14 days** |

**Exam mindset:** you are the architect in the room with security, legal and executives. Every item hides a **binding constraint**. Name it, choose the **simplest proportionate design** that meets it, put must-hold rules in **deterministic controls**, and say honestly what the design **gives up**.

**Expected scored items per domain** (60 × weight):
| # | Domain | Weight | ≈ Items | Detail |
|---|---|---|---|---|
| 1 | Solution Design and Architecture | 18% | **11** | [[01 Solution Design & Architecture]] |
| 2 | Claude Models, Prompting, and Context Engineering | 13% | **8** | [[02 Claude Models, Prompting & Context Engineering]] |
| 3 | Integration | **21%** | **13** | [[03 Integration]] |
| 4 | Evaluation, Testing, and Optimization | 17% | **10** | [[04 Evaluation, Testing & Optimization]] |
| 5 | Governance, Safety, and Risk Management | 16% | **10** | [[05 Governance, Safety & Risk Management]] |
| 6 | Stakeholder Communication and Lifecycle Management | 7% | **4** | [[06 Stakeholder Communication & Lifecycle Management]] |
| 7 | Developer Productivity and Operational Enablement | 8% | **5** | [[07 Developer Productivity & Operational Enablement]] |

> D1 + D3 = **39%**. D3 + D4 + D5 = **54%**: the exam rewards **integrating, measuring and governing** more than designing on a whiteboard.

---

## 2. The 15 golden rules of CCAR-P
1. **Name the binding constraint first.** Residency backed by attestations, an irreversible effect, an SLA ceiling or a quality floor outranks preferences (feature freshness, hosting convenience).
2. **The simplest proportionate design wins.** Single call → augmented LLM → workflow → agent → multi-agent, in that order; climb only when the constraint forces you.
3. **Must-hold rules live outside the model.** Code, gates, scoped credentials, idempotency keys, hooks, managed settings. A prompt instruction is never the guarantee.
4. **Prevent > detect.** Audit logs, dashboards and post-hoc review are **detective**. They evidence; they don't stop an irreversible action.
5. **Gate by reversibility and stakes.** Not everywhere (stalls), not nowhere (exposure), not on the plan only (execution diverges). Reversible steps run and are audited.
6. **Self-reported confidence is not a control.** Never let it decide approval for irreversible steps.
7. **Any option claiming "no trade-off" is suspect.** Surfaces, runtimes and tiers all impose trade-offs; the right answer names them.
8. **ZDR ≠ residency.** Retention is *how long*; residency is *where*. Each obligation needs its own control.
9. **Untrusted content is data, never instruction.** Retrieved documents, tool results, MCP responses and third-party Skills are injection surfaces; constrain what the agent can do after reading them.
10. **Least privilege, minimal footprint.** Only the tools, scopes, data and context the task needs; credentials never in context.
11. **Side effects need idempotency.** Retries meet side effects → idempotency key; reducing retry frequency keeps the mechanism.
12. **Evaluate on the deployed distribution, against the business outcome,** across every dimension that can fail (accuracy, groundedness, latency, cost, safety, security).
13. **Calibrate LLM judges against human labels** and name the bias (position, verbosity, self-preference, drift) before trusting the score.
14. **Separate effect from variance**: paired cases, several trials per case. **Pin and re-baseline** on model migration.
15. **Never overstate model certainty** to stakeholders: ADRs and SLAs state measured performance, trade-off and residual risk.

---

## 3. Question-stem signal → likely answer
| If the stem says… | Think… |
|---|---|
| "data must stay inside our cloud provider boundary", "existing attestations" | **Cloud-provider surface**; accept **feature lag + own runtime/session state** |
| "adopt new features as soon as released" + no residency constraint | **Anthropic API** (first-party features first) |
| "Anthropic should host the agent loop / we don't want to own session state" | **Claude Managed Agents**, if the surface and data-handling constraints allow it |
| "run in our own containers / VPC", "custom sandbox" | **Self-hosted Agent SDK or headless Claude Code** |
| "which steps should Claude do, which humans" | Delegate by **reversibility, stakes, accountability** |
| "which component fails first at 10× / for a malicious tenant" | The shared or synchronous component on the stated path (index without tenant filter, single serial call chain, shared quota) |
| "steps are known and fixed" | **Workflow**, not an agent |
| "one call with retrieval would do" | **Augmented LLM** |
| "reuse across teams, governed expertise" | **Skills-based** pattern |
| "subagent failed silently", "synthesis lost attribution" | Boundaries, **structured results with provenance**, per-subagent traces, partial-result propagation |
| "under a $X/month ceiling, maximize…" | **Value-based**: best measurable outcome within the ceiling |
| "pick a model for this workload" | **Cheapest tier meeting all binding constraints**; state why others fail |
| "output inconsistent", "prompt is vague" | Fix **scope, format, behavior**; don't over-constrain |
| "format errors" / "edge-case ambiguity" / "reasoning errors" | Structured output / few-shot / native thinking (+ effort) |
| "token bill", "N calls/day", "large static preamble" | **Token economics**: trim, cache stable prefix, retrieve |
| "cache hit rate is low" | **Stable before dynamic**; breakpoint after stable content; no timestamps in the prefix |
| "agent runs for hours", "context fills up" | **Context editing / memory tool / compaction**; effort per step |
| "agent has 40 tools / write access it never uses" | **Remove, scope down, or replace** with a context-efficient pattern |
| "shared API key", "user's token in the agent", "secret in prompt" | **Per-agent identity, short-lived scoped creds, secrets manager, server-side authz** |
| "accuracy is the problem, latency has headroom" (or vice versa) | Relieve the **binding** constraint at least cost to the other |
| "failure went unnoticed for weeks at scale" | **Instrumentation gap**: sampled quality evals, per-segment slices, tool/subagent error metrics |
| "huge stable corpus" / "small corpus" / "fast-changing data" | RAG + **contextual retrieval** + fallback / full context / agentic search |
| "MCP vs API vs agent handoff" | Reuse + discovery → MCP · single consumer + latency → API/CLI · autonomous peer with state → handoff |
| "load everything up front vs discover" | Large context + latency tolerant → **progressive discovery** |
| "duplicate payments after retries/timeouts" | **Idempotency key** |
| "suite passed, failure reached prod" | **Missing metric dimension or grading target** |
| "judge disagrees with reviewers" | **Name the bias**, correct it, calibrate on human labels |
| "B beat A on one run" | **Paired cases, trials per case** |
| "trace shows…" | Classify: prompt · retrieval · hallucination · tool/subagent · model mismatch |
| "deprecation date in N weeks", "regressions on new version" | **Pin, re-tune, re-baseline, or defer** within the timeline |
| "filter blocks legit users" | Move the control **onto the misuse path** |
| "retrieved doc / MCP response / Skill contains instructions" | **Untrusted = data**; allowlists, privilege separation, pinned/reviewed sources |
| "rank these risks" | **By exposure**; include quota exhaustion and supply chain |
| "approvals pile up" | Gate **irreversible** steps only |
| "obligation X must be evidenced" | Map to **surface/region, retention/ZDR, PII redaction, audit log, tenant isolation** |
| "outputs differ across groups" | Data vs prompt-framing vs eval-design bias |
| "SLA says 100% / never" | **Unsupportable**: clarify or change the architecture |
| "ADR draft", "security lead objects" | Make **trade-off + residual risk** explicit, no overstated certainty |
| "handoff package", "ops team takes over" | Missing **runbook, dependency, model pin, eval baseline, owner** |
| "roll this workflow out to 40 teams" | **Plugin + marketplace + managed settings** |
| "nightly / CI job, unattended" | Headless, allow rules, `dontAsk`, hooks, sandbox; never `bypassPermissions` on a shared host |
| "AI writes most of our PRs" | **Human ownership**: required human review, CODEOWNERS, tests as gates |

---

## 4. Domain 1 — Solution Design and Architecture (18%)
Detail: [[01 Solution Design & Architecture]]

### 4.1 Task delegation between Claude and humans (1.1)
| Step property | Assign to | Example |
|---|---|---|
| Reversible, high volume, low stakes | **Claude** | Classify tickets, draft replies, extract fields |
| Medium stakes, judgment needed, reversible with effort | **Collaborative**: Claude drafts, human approves | Contract redlines, credit memo |
| Irreversible, high stakes, or a named person is accountable | **Human** (Claude may prepare) | Final credit decision, legal sign-off, payments above threshold |
Justify each assignment against **reversibility, stakes and accountability**. Accountability can't be delegated to a model.

### 4.2 End-to-end architecture evaluation (1.2)
- Walk **input → processing → output → feedback** against the stated **scalability, maintainability and access-control** requirements.
- Identify the **component that fails first** under the specified **load** (serial call chain, shared rate-limit pool, unbounded context growth, synchronous tool on the hot path) or **trust condition** (shared index with no tenant filter, tool with broader credentials than the caller, feedback loop that writes untrusted content into memory).
- Feedback loops are part of the architecture: where do corrections, ratings and incidents flow back into evals and prompts?

### 4.3 Architectural pattern selection (1.3)
| Pattern | Choose when | Delegation boundary |
|---|---|---|
| **Workflow** (chaining, routing, parallelization in code) | Steps known; predictability and auditability bind | Code owns control flow; model fills steps |
| **Augmented LLM** (one call + retrieval/tools/memory) | One call solves it | Model answers; app owns everything else |
| **Agentic** (model chooses tools and steps) | Path can't be specified in advance; errors recoverable | Model owns the next action inside tool and permission limits |
| **Skills-based** (packaged instructions/scripts loaded on demand) | Reuse across teams + governance of expertise | Skill authors own the procedure; the agent decides when to load it |
Justify the **delegation boundary** the pattern sets against reuse, governance and risk profile.

### 4.4 Orchestrator and subagent decomposition (1.4)
| Failure point | Symptom | Fix |
|---|---|---|
| **Task boundaries** | Overlapping or missing subtopics, duplicated work | Partition by explicit scope; brief each subagent completely (they start isolated) |
| **Control flow** | One subagent timeout kills the run; endless re-delegation | Local retry for transient errors, caps, structured error + partial results to the orchestrator |
| **Result synthesis** | Lost attribution, contradictions silently merged | Structured outputs with **provenance**; conflicts surfaced with sources |
| **Observability** | Can't tell which subagent failed | Per-subagent spans, correlation IDs, logged inputs/outputs |

### 4.5 Value-based architectural decisions (1.5)
- Pillars: **efficiency, transformation, productivity, solution cost, performance SLAs**.
- Pick the option that **maximizes measurable business outcome under the stated cost or SLA ceiling**. A feature that breaks the ceiling loses even if it is valuable; a cheap option that misses the outcome loses too.
- Quantify: volume × value per task × success rate − (tokens + infra + human review) cost.

### 4.6 Deployment surface and agent runtime selection (1.6) 🔥
| Surface | Strengths | Trade-offs |
|---|---|---|
| **Anthropic API** | First access to new models, betas and tools; hosted runtime option | Data processed by Anthropic; residency limited to what the API offers |
| **Amazon Bedrock · Google Vertex AI · Microsoft Foundry** | Inside the enterprise's existing cloud boundary, IAM, billing and attestations | **Feature availability can lag**; some features/runtimes not offered; you typically own the agent loop |

| Runtime | You own | Use when |
|---|---|---|
| **Messages API loop** | Loop, tools, state, hosting | Full control, any surface, simple agents |
| **Self-hosted Agent SDK / headless Claude Code** | Hosting, sandbox, session state (harness provided) | Batteries-included agent in your infra/VPC |
| **Claude Managed Agents** | Config + your custom tools | Anthropic hosts the loop, sessions and sandbox |
Justify the trade-offs on **latency, feature availability, hosting, session state, sandboxing, data custody**.
> ⚠️ **Product note:** at the time of writing, Managed Agents runs on Anthropic-operated surfaces, not on Bedrock / Vertex AI / Foundry, and some data-handling arrangements (e.g. ZDR) may not cover it. The first-party API also offers some inference-geography controls, which don't by themselves satisfy "inside our cloud account". Verify current availability per surface.

⚠️ **Traps:** automating the accountable step · happy-path review · agentic by default · free-text subagent results · features over the ceiling · "ZDR covers residency" · "no trade-off".

---

## 5. Domain 2 — Claude Models, Prompting, and Context Engineering (13%)
Detail: [[02 Claude Models, Prompting & Context Engineering]]

### 5.1 Model tier selection (2.1)
| Tier | Profile |
|---|---|
| **Haiku** | Lowest latency and cost; classification, routing, extraction at volume, subagent reading |
| **Sonnet** | Balanced default for most production, coding and agent work |
| **Opus** (and the frontier tier above it) | Hardest reasoning and long-horizon agentic work; highest cost and latency |
Rule: the tier that satisfies **all** binding latency, cost and quality constraints, and an explicit reason why each rejected tier fails. Also consider "stronger model at lower effort" before a multi-model cascade.
> ⚠️ **Product note:** the late-2026 lineup and prices change often; reason from the tier profile and the stated constraints, not memorized numbers.

### 5.2 System prompt diagnosis and revision (2.2)
- Degraded or inconsistent output usually traces to **underspecification**: missing **scope** (what's in/out), **format** (structure, length, schema), **behavior** (what to do when unsure, when data is missing, when to refuse or escalate).
- Pick the revision that constrains those **without over-constraining** legitimate variation. Explain *why* a rule exists; examples > CAPS.

### 5.3 Prompting technique selection (2.3)
| Observed failure | Technique | Why not the others |
|---|---|---|
| Simple, well-specified task works | **Zero-shot** | Examples only add tokens |
| Inconsistent format / ambiguous boundary cases | **Few-shot** (2–4 targeted examples) | Thinking doesn't fix format |
| Must match a schema exactly | **Structured output** (schema / strict tools) | Few-shot is still probabilistic |
| Multi-step reasoning errors | **Native thinking** (adaptive) with effort tuned | Prompted CoT costs output tokens and duplicates native thinking |
Choose the technique that addresses the **observed failure** for the stated complexity **without unnecessary token cost**.

### 5.4 Context composition and token economics (2.4)
- Break the context into parts (system, tools, retrieved docs, history, tool results) × **call volume** to find where tokens go.
- Reduce without losing task-relevant information: trim tool output to needed fields, retrieve instead of preload, drop stale history, **cache** the stable bulk.
- Count cached reads separately: a large prefix read from cache is cheap; the same prefix uncached on every call is not.

### 5.5 Cache breakpoints and reusable packaging (2.5)
```text
[tools — stable] → [system prompt — stable] → [shared docs — stable] ⟵ breakpoint
→ [per-user / per-request content — dynamic] → [question]
```
- **Stable content precedes dynamic content.** Any byte change in the prefix invalidates everything after it.
- Place breakpoints at the end of each stable segment that's reused across the call pattern (shared across users vs per-session).
- **Modular / Skill-based packaging**: shared instruction modules and Skills keep the reusable part identical across calls and load detail only when needed.
> ⚠️ **Product note:** limits (number of breakpoints per request, minimum cacheable length, TTL options) are model- and API-specific; check the docs. Silent invalidators: timestamps, unsorted JSON, varying tool sets, editing the system prompt mid-conversation.

### 5.6 Reasoning effort and context lifecycle (2.6)
| Need | Strategy |
|---|---|
| Stale tool results bloat the window | **Context editing** (clear old tool results / thinking) |
| State must persist across sessions or survive resets | **Memory tool** (external store, read on demand) |
| Session longer than the window | **Compaction** (summarize earlier context) |
| Latency vs accuracy per step | **Effort** per step/route: low for routine and subagents, high for hard decisions |
Pick the strategy that **sustains performance across the stated session length** within the latency and accuracy requirements.

⚠️ **Traps:** biggest tier "to be safe" · more CAPS rules · CoT + thinking · everything every call · timestamp in the prefix · bigger window instead of lifecycle.

---

## 6. Domain 3 — Integration (21%) 🔥
Detail: [[03 Integration]]

### 6.1 Least-privilege tool configuration (3.1)
- Audit each agent and **subagent** tool list: **remove** unused tools, **scope down** (read-only, single tenant/account, bounded parameters), or **replace** with a **context-efficient access pattern** (search/filter tool instead of "dump table", tool search / deferred loading for large catalogs).
- Minimal footprint: the agent holds as little data, access and context as the task needs.

### 6.2 Authentication and authorization posture (3.2)
| Risk | Example | Mitigation |
|---|---|---|
| Credential exposure | Key in prompt, repo, tool output, logs | Secrets manager; inject at the tool layer; never in model context |
| Long-lived shared secret | One service key for all agents | **Per-agent identity**, short-lived tokens (OAuth, workload identity federation) |
| Privilege escalation | Agent acts with the user's admin token; subagent reaches high-privilege tool | Scoped delegation (on-behalf-of with minimal scopes), server-side authorization per call, tool scopes per subagent |
| Confused deputy via MCP | Remote server acts with broader rights than the caller | OAuth with minimal scopes, allowlisted servers, per-user authorization |

### 6.3 Relieving the binding performance constraint (3.3)
| Lever | Helps accuracy | Helps latency | Cost to the other |
|---|---|---|---|
| Deeper retrieval / more chunks | ✅ | ❌ | More tokens, slower |
| Reranking | ✅ | small ❌ | Small added latency |
| Larger model tier | ✅ | ❌ | Slower, costlier |
| Smaller tier / lower effort | ❌ | ✅ | Quality risk |
| Prompt caching | — | ✅ (prefix) | None to accuracy |
| Call pattern (parallel calls, fewer serial steps, streaming) | — | ✅ | Little |
Select the change that relieves the **binding** constraint **at least cost to the other**.

### 6.4 Instrumentation and monitoring gaps (3.4)
- A failure that went undetected at scale usually lacked **semantic** signals: sampled production evals (groundedness, correctness), refusal/escalation rates, **tool and subagent error rates**, **per-segment** slices (tenant, language, document type), trace-level correlation IDs.
- Pick the monitoring that would have **surfaced that specific failure**, not "more logging".

### 6.5 Retrieval architecture selection (3.5)
| Corpus / query | Architecture |
|---|---|
| Small, stable, fits in context | **Full-corpus context** (cached) |
| Large, mostly stable, lookup-style queries | **Pre-built RAG pipeline** |
| Fast-changing, structured sources, exploratory or multi-hop | **Agentic search with tools** |
When indexing is chosen: **contextual retrieval** (chunk-specific context prepended before embedding and keyword indexing), **hybrid** embeddings + BM25, **reranking**, sensible chunking, and a **fallback** (broaden query, agentic search, or an honest "not found") within latency and cost limits.

### 6.6 Connection mechanism selection (3.6)
| Mechanism | Favoured by |
|---|---|
| **MCP** | Reuse across clients/agents, discovery, standard auth (OAuth), governance via allowlists |
| **Direct API / CLI** | Single consumer, tight latency, stateless calls, an existing well-known CLI |
| **Agent-to-agent handoff** | The other side is an autonomous agent with its own state, owner and policy; long-running delegated work |
Weigh **latency, security and statefulness**.

### 6.7 Progressive discovery vs monolithic context loading (3.7)
- **Progressive**: tool search / deferred tool loading, Skill metadata first then body, MCP resources listed then fetched. Best when context demands are large and latency is tolerant.
- **Monolithic**: everything up front. Best when content is small, always needed and latency is tight (one round-trip, cacheable).

### 6.8 Production reliability controls (3.8)
| Failure pattern in traces | Control |
|---|---|
| Bursts of 429 / overloaded | Backoff + jitter, honor `retry-after`, concurrency limits, queue |
| Duplicated side effects after client timeouts | **Idempotency key** on the side-effecting tool |
| Sustained provider/region failure | **Fallback routing** (other region/surface/model), checked for feature parity |
| Retry storms | Retry budget, circuit breaker |
Specify the control **without introducing duplicate effects**.

⚠️ **Traps:** every tool everywhere · shared keys · accuracy fix that breaks latency · uptime-only monitoring · one retrieval style · MCP for everything · load-all · fewer retries instead of idempotency · batch for synchronous side effects.

---

## 7. Domain 4 — Evaluation, Testing, and Optimization (17%)
Detail: [[04 Evaluation, Testing & Optimization]]

### 7.1 Evaluation coverage gaps (4.1)
| Failure in prod | Missing dimension / target |
|---|---|
| Fluent answer contradicting the source | **Groundedness** |
| Leaked PII, unsafe advice | **Safety** |
| Followed injected instructions | **Security** (adversarial cases) |
| Timeouts at peak | **Latency** (p95/p99) |
| Bill tripled | **Cost** per task |
| Right answer, wrong tool calls / side effects | **Grading target**: trajectory and tool calls, not only final text |

### 7.2 Deriving evaluations from business processes (4.2)
1. Identify the **decision** the eval must support: model change, prompt change, or release gate.
2. Select the **portion of the process** that decision affects (e.g. the triage step, not the whole journey).
3. Derive the **success criterion from the business outcome** (correct routing that avoids rework, not BLEU).
4. Mix methods to cover the **deployed distribution**: sampled production cases, edge cases, adversarial cases, code-graded checks, calibrated judge, human review.

### 7.3 LLM-as-judge design and bias (4.3)
| Bias | Signal | Correction |
|---|---|---|
| **Position** | Prefers first (or second) answer | Randomize/swap order, score both |
| **Verbosity** | Longer answers score higher | Length-neutral rubric anchors, penalize unsupported content |
| **Self-preference** | Prefers outputs of its own model family | Judge from a different model; human-calibrated |
| **Judge drift** | Agreement changes over time / after judge update | Pin judge version; periodic recalibration on human labels |
Always measure **agreement with human review** before trusting or gating.

### 7.4 Experimental design for configuration comparison (4.4)
- **Same cases for both configurations** (paired design).
- **Several trials per case** to estimate run-to-run variance; more trials where outputs vary more.
- Compare the **difference** against variance; within the **sample and cost budget**, prefer fewer cases × enough trials over many cases × one trial when variance dominates.
- Change **one variable** at a time.

### 7.5 Root-cause isolation from logs and traces (4.5)
| Trace evidence | Root cause | Corrective action |
|---|---|---|
| Instruction missing/contradictory; model did what it was told | **Prompt failure** | Revise the prompt |
| Relevant doc absent from retrieved set | **Retrieval failure** | Fix retrieval (index, query, rerank, filters) |
| Relevant doc retrieved, answer contradicts it | **Hallucination** | Grounding: citations, "answer only from sources", groundedness checks |
| Tool returned error/timeout; subagent returned bad data | **Tool / subagent error** | Fix the tool, structured errors, retries |
| Task needs capability/context beyond the configured model | **Model mismatch** | Right tier/effort/window |

### 7.6 Cost and latency optimization (4.6)
- Read telemetry: spend by route/step, input vs output tokens, **cache read vs cache write vs uncached**, latency by step.
- Optimize **where spend concentrates**: fix a low cache hit rate (prefix ordering), trim bloated context, move latency-tolerant work to batch, lower effort or tier on steps with headroom, parallelize serial steps.
- Every change is checked against the **stated quality floor** on the eval.

### 7.7 Model version migration (4.7)
| Situation | Response |
|---|---|
| Regressions on candidate, deprecation far away | **Pin** current; **re-tune prompts**; re-test |
| New model changes behavior/scores, eval no longer comparable | **Re-baseline evaluations** |
| Candidate passes, date approaching | Migrate with staged rollout |
| Regressions unresolved and timeline allows | **Defer** (but plan before the retirement date) |
Manage **behavioral drift within the timeline**; never flip an unpinned alias on deprecation day.

⚠️ **Traps:** accuracy-only suites · benchmark as gate · bigger judge · one run · prompt-first debugging · downgrade everywhere · last-minute migration.

---

## 8. Domain 5 — Governance, Safety, and Risk Management (16%)
Detail: [[05 Governance, Safety & Risk Management]]

### 8.1 Guardrail placement (5.1)
- Trace the **described misuse path** (input → retrieval → tool → output channel) and place the control **on that path**: tool-level parameter limits, recipient/domain allowlists, output filters on the external channel, retrieval scoped to the caller.
- Reject controls that **degrade the stated legitimate use** (blanket keyword blocks, removing the tool entirely).

### 8.2 Prompt injection surface and controls (5.2)
| Surface | Control |
|---|---|
| Retrieved documents | Treat as data; source allowlists; no privileged tools reachable from untrusted reads without a gate |
| Tool results | Validate/structure; don't let results expand permissions |
| MCP server responses | Allowlisted, pinned, reviewed servers; minimal scopes |
| Third-party Skills | Review, pin versions, restrict allowed tools, governed distribution |
Plus: **privilege separation** (reader agent without send/write tools), human gate or allowlist on outbound actions, the "untrusted input + private data + external channel" combination broken on at least one leg.

### 8.3 Risk assessment and ranking (5.3)
| Category | Example |
|---|---|
| Attack surface | Injection via tickets, exposed MCP endpoint |
| Failure modes | Wrong refund, silent subagent failure |
| **Token and quota exhaustion** | Runaway loop, one tenant consumes shared quota, denial-of-wallet |
| **Dependency and supply chain** | Unpinned MCP server or Skill, model deprecation, single provider |
Rank **by exposure** (reachability × likelihood × impact), not by how alarming it sounds.

### 8.4 Human-in-the-loop checkpoints (5.4)
```mermaid
flowchart LR
    A["Action"] --> R{"Reversible?"}
    R -->|Yes| L{"High stakes?"}
    L -->|No| RUN["Run + audit"]
    L -->|Yes| C["Constrain deterministically or gate"]
    R -->|No| G["Pre-execution human gate"]
```
- Gates **pause execution** at irreversible or high-stakes actions **without stalling acceptable-risk paths**.
- Read-only steps need no gate; reversible ones are audited; outbound actions can be **constrained deterministically** (address on file, allowlist) instead of reviewed.

### 8.5 Architectural controls for compliance obligations (5.5)
| Obligation (stated generically in v1.1) | Control that evidences it |
|---|---|
| Data must be processed in a region / boundary | **Data residency + deployment surface** |
| Data must not be retained by the provider | **Retention / zero-data-retention configuration** |
| Personal data must be minimized | **PII detection and redaction** (before model and storage where required) |
| Actions must be attributable and reviewable | **Audit logging** |
| Customers' data must not mix | **Tenant isolation** (per-tenant indexes, filters, keys, quotas) |
Select the **control set** that evidences the obligation; one control rarely covers two obligations.

### 8.6 Bias source identification and mitigation (5.6)
| Source | Evidence | Mitigation |
|---|---|---|
| **Data bias** | Disparity tracks training/retrieval data composition | Rebalance, augment, fix data sources |
| **Prompt-framing bias** | Disparity disappears with neutral framing; proxies (names, zip codes) in prompt | Remove proxies, neutral framing, structured criteria |
| **Evaluation-design bias** | Eval set or labels unrepresentative; disparity is an artifact | Stratified representative sets, corrected labels |

⚠️ **Traps:** blanket filters · "ignore injected instructions" prompt · headline-driven ranking · gate everything/nothing · confidence threshold · ZDR for residency · audit log as prevention · "be fair" prompt.

---

## 9. Domain 6 — Stakeholder Communication and Lifecycle Management (7%)
Detail: [[06 Stakeholder Communication & Lifecycle Management]]

### 9.1 Unsupportable commitments in requirements and SLAs (6.1)
| Commitment | Why unsupportable | Resolution |
|---|---|---|
| "100% accurate", "never hallucinates" | Probabilistic system | Measured target on a defined eval set + review step for high stakes |
| "Identical output every time" | Non-deterministic generation | Structured output + validation; define equivalence |
| "p99 < 300 ms" with multi-step agent + large model | Architecture can't meet it | Async path, smaller tier, caching, or renegotiate |
| "Data never leaves region" on a surface that can't guarantee it | Surface mismatch | Change surface or clarify scope |

### 9.2 Architecture decision records (6.2)
A good ADR: **context** · **decision** · the **stakeholder constraint** it answers · **options considered** · **trade-off** · **residual risk** + mitigation · **revisit triggers** (model deprecation, cost threshold, eval drop). Revise the draft that ignores, e.g., the security lead's constraint, and phrase model behavior as **measured and monitored**, not guaranteed.

### 9.3 Operational handoff completeness (6.3)
Checklist the receiving team needs: model + version pin and **deprecation dates** · prompt/config versions · **eval baseline** and gates · **runbooks** (rate limits/quota, provider outage + fallback, prompt/model rollback, eval regression, injection incident) · **dependencies and owners** (MCP servers, keys, quotas, vector index refresh) · dashboards, alerts and **alert ownership** · escalation paths · cost budget.

⚠️ **Traps:** signing absolutes · confident ADRs · "it's all in the repo".

---

## 10. Domain 7 — Developer Productivity and Operational Enablement (8%)
Detail: [[07 Developer Productivity & Operational Enablement]]

### 10.1 Packaging and distributing Claude Code workflows (7.1)
- **Plugin** contents: **skills, hooks, subagents, commands, MCP configuration**.
- Distributed through a **marketplace** (org-approved); versioned with an owner.
- **Managed settings** (highest precedence) enforce what must hold centrally, especially for **unattended** runs: deny rules, allowed MCP servers/marketplaces, required hooks, permission-mode limits. Teams keep their own skills, commands and preferences.

### 10.2 Agent SDK and Claude Code configuration (7.2)
| Permission mode | Behavior | Fit |
|---|---|---|
| `default` | Prompts for actions not pre-allowed | Interactive work |
| `acceptEdits` | Auto-accepts file edits | Trusted interactive editing |
| `plan` | Read-only analysis and planning | Review before change |
| `auto` | Model-based classifier approves or blocks actions | Fewer prompts with a safety check |
| `dontAsk` | Never prompts; denies anything not pre-approved | **Headless/CI with explicit allow rules** |
| `bypassPermissions` | Skips permission checks | Only isolated, disposable sandboxes |
Plus **hooks** (deterministic checks at lifecycle points, e.g. block a tool call before it runs), **subagent definitions** (scoped tools and prompts), **headless/CI** (`-p`, structured output).
> ⚠️ **Product note:** mode names are from the guide; exact semantics (especially `auto`) can evolve, so check the Claude Code docs.

### 10.3 Accountability for AI-generated code (7.3)
- The control that **preserves human ownership**: a named human author/approver accountable for each change, **required human review**, CODEOWNERS on sensitive paths, tests/linters/security scans as gates, provenance recorded (which changes were AI-assisted).
- AI review can assist; it doesn't replace the accountable human.

⚠️ **Traps:** copy-paste config · locking everything centrally · `bypassPermissions` unattended · AI-only review · auto-merge.

---

## 11. Foundations refresher (CCAR-F assumed; express review)
| Topic | Know it cold |
|---|---|
| Agentic loop | Continue while `stop_reason == "tool_use"` (run tools, append `tool_result`), stop on `"end_turn"`; never parse "done" from text; iteration cap = safety net |
| Coordinator / subagents | Hub-and-spoke; subagents start with **isolated context**, so pass findings explicitly; spawn with the **Task** tool (`allowedTools` includes `"Task"`); parallel = several Task calls in **one** response |
| Hooks vs prompts | Hooks and programmatic prerequisites **enforce** (`PreToolUse` to block, `PostToolUse` to normalize); prompts and few-shot are probabilistic |
| Tool descriptions | The primary selection mechanism; fix minimal/overlapping descriptions first; 4–5 role-scoped tools > 18 |
| Structured MCP errors | `isError` + `errorCategory` (transient / validation / business / permission) + `isRetryable` + message; empty result ≠ failure |
| MCP scopes | Project `.mcp.json` (committed, `${ENV}` secrets) vs user `~/.claude.json` |
| CLAUDE.md & co. | User `~/.claude/CLAUDE.md` (not shared) · project · directory · `.claude/rules/*.md` with `paths:` · `.claude/commands/` · `.claude/skills/<name>/SKILL.md` (on demand, `context: fork`, `allowed-tools`) |
| Plan mode | Multi-file/architectural change → plan first; small clear fix → direct |
| CI | `claude -p` (non-interactive) + `--output-format json` (+ schema) for machine-readable findings; independent instance reviews generated code |
| Prompting | Explicit report/skip criteria + **2–4 few-shot** examples beat "be conservative" |
| Structured output | `tool_use` with JSON schema; nullable fields prevent fabrication; schema fixes syntax, not semantics; retry with the specific error only when the data exists |
| Batches | ≈ 50% cheaper, up to 24 h, no SLA; match by `custom_id`; latency-tolerant work only |
| Long cases | **Case-facts block** outside summarized history; trim tool output; key facts first |
| Escalation | Explicit request for a human, policy gap, no progress; **not** sentiment, **not** self-reported confidence |
| Provenance | Claim → source mappings survive synthesis; conflicting sources kept with attribution |
| Stratified review | A high aggregate (e.g. 97%) can hide failing segments; sample by type/field |
> ⚠️ **Product note:** on the newest models some CCAR-F-era mechanics changed (e.g. forced `tool_choice` may be rejected; strict tools or structured outputs replace it; adaptive thinking + effort replace fixed thinking budgets). Answer by the guide's concept: **schema-enforced structure, model-managed reasoning**.

Side-by-side comparison: [[16 Foundations vs Professional]].

---

## 12. The 3 official sample questions: what they teach
| Sample | Scenario (summarized) | Correct | Lesson |
|---|---|---|---|
| **1 · D1** | Financial firm; legal requires documents and model inputs to stay inside its cloud boundary (attestations held); product wants new features ASAP; platform wants Anthropic to host the agent loop | **A**: cloud marketplace surface; **residency binds**; accept **feature lag + owning runtime and session state** | B: ZDR ≠ residency · C: mirroring still sends inputs out · D: hosted runtime isn't on every surface, and "no trade-off" is a red flag |
| **2 · D3** | Expense agent; rate-limit burst; client wrapper retries with backoff; duplicates trace to client timeouts after the payment already executed | **B**: **idempotency key** so the tool returns the original result | A: reduces frequency, keeps the mechanism · C: batch doesn't fit synchronous side effects or fix duplicates · D: prompt isn't enforceable, and the model never sees the client retry |
| **3 · D5** | Six-step account agent; approval gate before every tool call; hours of delay; billing change triggers an immediate charge | **B**: gate **only the billing change**; constrain email to the address on file; audit log reverses contact updates | A: post-hoc review can't prevent an irreversible charge · C: plan gate still delays and execution can diverge · D: self-reported confidence isn't a deterministic control |

> **Pattern:** name the hard constraint → choose the **deterministic, targeted** control → accept and **state the trade-off**. Distractors are prompt-only, detect-only, frequency-reducing, confidence-based or "no trade-off".

---

## 13. How to eliminate distractors in CCAR-P
> [!example] Eliminate first the option that…
> - **Puts a must-hold rule in a prompt** (payments, permissions, injection, PII).
> - **Detects instead of prevents** ("rely on the audit log") when the action is irreversible.
> - **Gates everything or nothing**, or gates the plan instead of the action.
> - **Trusts self-reported confidence.**
> - **Claims no trade-off** or assumes a feature exists on every surface.
> - **Uses ZDR for residency** (or any control for the wrong obligation).
> - **Buys a bigger model or window** for a specification, retrieval or cost problem.
> - **Over-engineers** (multi-agent, custom classifier, new infra) where a workflow or one call suffices.
> - **Fixes the wrong component** (prompt when retrieval failed).
> - **Trusts an aggregate or a single run.**
> - **Overstates certainty** to stakeholders.
> - **Runs unattended with `bypassPermissions`.**
>
> If two options survive, pick the one that is **deterministic, targeted to the stated path, proportionate, and honest about its trade-off**.

**Multiple-response items:** the item says how many to select; judge each option on its own.
**Time:** ≈ 1:43 per item. Flag at 2–3 min; keep ~15 min for flagged items; leave nothing blank (the 10 unscored items can't be told apart).
Full catalog: [[09 Anti-Patterns & Distractors]].

---

## 14. Artifact-reading quick guide
The guide says scenarios present **architecture diagrams, configuration files, logs and traces, evaluation results, and code**. Read the artifact *before* the options. Full method: [[08 Artifact Review Playbook]].
| Artifact | Look for first |
|---|---|
| **Architecture diagram** | Trust boundaries (where untrusted content enters, where data leaves), shared components (index, quota, credentials), synchronous chains on the hot path, missing feedback loop, which surface/runtime each box runs on |
| **Config** (settings, MCP, agent definitions) | Permission mode, allow/deny rules, tool lists per (sub)agent, write scopes, secrets inline, cache breakpoint placement, timeouts/retries, model version pinned or alias |
| **Logs / traces** | Ordering via timestamps (did the tool execute before the timeout?), `stop_reason`, tool errors, retrieved doc IDs vs the cited ones, which subagent failed, retry counts |
| **Eval results** | Per-segment slices vs aggregate, number of trials and variance, judge–human agreement, missing dimensions (groundedness, safety, latency, cost) |
| **Telemetry** | Spend by step/route, cache read vs write vs uncached, p95/p99 vs mean, quota consumption per tenant |
| **Code** | Where retries live (client wrapper vs model), idempotency keys on side effects, credential handling, authorization checks server-side |
| **Discovery notes / SLA / ADR / handoff** | Absolutes ("always", "100%", "never"), the stakeholder constraint not addressed, missing runbook/owner/model pin |

---

## 15. Final checklist
**The night before**
- [ ] Read §2 (golden rules) and §3 (signals) twice
- [ ] Reviewed the 3 official samples (§12) and their pattern
- [ ] Clear on: surfaces × runtimes (§4.6), retrieval selection (§6.5), reliability controls (§6.8), judge biases (§7.3), root-cause classes (§7.5), gate placement (§8.4), obligation → control (§8.5), permission modes (§10.2)
- [ ] Express Foundations review (§11)
- [ ] Skimmed [[09 Anti-Patterns & Distractors]], [[10 Cheat Sheet]] and [[08 Artifact Review Playbook]]
- [ ] Checked the appointment: time, name identical to the ID. If online (OnVUE): camera, clear desk, system test
- [ ] Sleep 7–8 h 😴 (no new material)

**Exam morning**
- [ ] Only §2, §3, §12 and §13
- [ ] Log in or arrive 30 min early
- [ ] Mantra: **name the binding constraint · simplest proportionate design · deterministic over prompt · prevent over detect · gate by reversibility · state the trade-off**

Then test yourself: [[11 Flashcards]] · [[12 Practice Exam]] · plan: [[14 2-Day Plan]].
