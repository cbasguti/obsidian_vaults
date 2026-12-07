---
tags: [ccar-p, anti-patterns]
---
# 09 Anti-Patterns & Distractors
Back: [[00 Home]] · Full review: [[15 Premium Cheat Sheet]] · Quick traps: [[10 Cheat Sheet]] · Reading artifacts: [[08 Artifact Review Playbook]] · Test yourself: [[12 Practice Exam]]

> CCAR-P items are architect scenarios. They ask which option **satisfies the stated constraints**, which component **fails first**, which control **closes the path**, or which revision **makes the trade-off explicit**. The wrong options are rarely absurd. They are what a capable engineer proposes when they skip naming the **binding constraint**: a stronger prompt, a bigger model, a gate on everything, a log line, an option that "satisfies everything". This note names those moves so you can strike them in the ≈ 1 min 43 s you have per item.

## 1. The anti-patterns, by domain
"Ref" uses this vault's skill numbering (1.1–7.3, in guide order).

### D1 · Solution Design & Architecture (18%) → [[01 Solution Design & Architecture]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 1 | **Delegate the whole process to Claude** (or keep it all human "to be safe") | Maximum automation, or maximum caution | Assign each step by **reversibility, stakes and accountability**: Claude for reversible, high-volume work; humans keep accountable or irreversible decisions; collaborative (Claude drafts, human approves) in between | 1.1 |
| 2 | **Judging an architecture on the happy path** | The diagram "looks complete" | Walk input → processing → output → feedback under the **stated load or trust condition** and name the **component that fails first** (the shared index with no tenant filter, the synchronous call chain at 10× load) | 1.2 |
| 3 | **Agentic by default** for a process whose steps are known | Sounds more capable and future-proof | **Workflow** when the path is predictable; **augmented LLM** (one call + retrieval/tools) when one call suffices; **Skills** when reuse and governance across teams bind; agentic only where the path can't be specified in advance | 1.3 |
| 4 | **Decomposition with overlapping subtasks, free-text results and no per-subagent trace** | "The orchestrator will sort it out" | Clear task boundaries, **structured results with provenance**, per-subagent traces and correlation IDs, local recovery for transient errors, **partial results propagated** instead of a silent failure or a full restart | 1.4 |
| 5 | **The most feature-rich option** regardless of the cost or SLA ceiling | More features = more value | Maximize the **measurable business outcome under the stated ceiling**; map each proposal to a value pillar (efficiency, transformation, productivity, solution cost, performance SLA) and drop what breaks the ceiling | 1.5 |
| 6 | **First-party API + hosted runtime when a cloud-boundary residency obligation binds** (and "ZDR covers residency") | Newest features, no runtime to own | Residency binds → **the cloud-provider surface**, and accept the trade-off: **feature lag + owning the agent runtime and session state** | 1.6 |

### D2 · Models, Prompting & Context Engineering (13%) → [[02 Claude Models, Prompting & Context Engineering]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 7 | **Largest model for every workload** | Quality usually rises | **The cheapest tier that satisfies all binding latency, cost and quality constraints**, and say why each rejected tier fails (too slow, too costly, below the quality floor) | 2.1 |
| 8 | **Patching inconsistent output with more rules, CAPS and "never"** | Feels explicit | Find the **underspecification** (scope, format, behavior) and revise it, **without over-constraining** legitimate variation (tone, length, valid alternative answers) | 2.2 |
| 9 | **Technique mismatched to the failure**: few-shot for a reasoning failure, thinking for a format failure, prompted CoT on top of native thinking | "More technique can't hurt" | Format drift → **structured output** / few-shot · ambiguous cases → **few-shot** · multi-step reasoning → **native thinking** with effort tuned · simple task → **zero-shot**. No technique that adds tokens without fixing the observed failure | 2.3 |
| 10 | **Sending the full corpus, every tool and the whole history on every call** | Nothing is ever missing | Compute **tokens × call volume**; cut what is not task-relevant, cache what is stable, retrieve what is needed | 2.4 |
| 11 | **Dynamic content at the top of the prompt** (timestamp, user ID, retrieved chunks before the instructions) | Natural reading order | **Stable content precedes dynamic content**; breakpoint after the stable prefix; repeated instructions packaged as modules or **Skills** so reuse is maximized across the call pattern | 2.5 |
| 12 | **Max effort everywhere / let the context fill up, then buy a bigger window** | One config change | **Effort per step** (low for routine, high for hard steps); lifecycle: **context editing** clears stale tool results, **memory tool** keeps state across sessions, **compaction** summarizes long sessions | 2.6 |

### D3 · Integration (21%) → [[03 Integration]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 13 | **Every tool and every MCP server on every agent**, write scopes "just in case" | The agent might need them | **Least privilege + minimal footprint**: remove unused tools, scope read vs write, per-subagent tool sets; replace bulky tools with a **context-efficient access pattern** (search, filtered query, tool search) | 3.1 |
| 14 | **Shared service account or long-lived key; the agent holds the user's admin token; secrets in the prompt or repo** | Fast to wire up | **Distinct identity per agent**, short-lived scoped credentials (OAuth, workload identity federation), secrets manager, **credentials never in model context**, authorization checked server-side on every call | 3.2 |
| 15 | **A change that relieves one constraint by wrecking the other** (bigger model + deeper retrieval when latency binds) | Accuracy goes up | Name the **binding constraint** (accuracy or latency) and pick the change that relieves it **at least cost to the other** (reranking, caching, call pattern, tier) | 3.3 |
| 16 | **Monitoring only uptime, latency and HTTP errors** | Default dashboards | The failure was **semantic or segment-level**: add sampled quality evals in production, tool and subagent error rates, per-tenant/segment slicing, trace-level alerts | 3.4 |
| 17 | **One retrieval style for every corpus** (vector RAG for everything, or the whole corpus in context) | One pipeline to run | Choose by **corpus size, change rate, query pattern, latency/cost limits**: small & stable → full context (cached) · large & stable → indexed RAG with **contextual retrieval** + reranking + **fallback** · fast-changing or exploratory → agentic search with tools | 3.5 |
| 18 | **MCP for everything** (or a bespoke API call for an integration many clients share) | "MCP is the standard" | **MCP** for reusable, discoverable integrations shared across clients · **direct API/CLI** for one consumer and tight latency · **agent-to-agent handoff** when the other side is an autonomous agent owning its own state | 3.6 |
| 19 | **Load every document and tool definition up front** | Simple, no extra round-trips | **Progressive discovery** (tool search, Skill metadata → body on demand, resources) when context demands are large and latency is tolerant; monolithic only when content is small and latency is tight | 3.7 |
| 20 | **Retrying side-effecting calls without idempotency** / prompt "check before paying again" | Retries fix transient errors | **Idempotency key** on side-effecting tools; backoff + jitter honoring `retry-after`; fallback routing; never a prompt for a duplicate-effect guarantee | 3.8 |

### D4 · Evaluation, Testing & Optimization (17%) → [[04 Evaluation, Testing & Optimization]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 21 | **Accuracy-only suite**, grading only the final answer | Accuracy is what the business asked for | Find the **missing dimension** (groundedness, safety, security, latency, cost) or **grading target** (trajectory, tool calls, citations) and add the metric that would have caught it pre-release | 4.1 |
| 22 | **Generic benchmark or synthetic-only set as the release gate** | Easy to obtain | Derive the eval from the **business process**: the portion that supports the decision (model change, prompt change, release gate), success criterion from the **business outcome**, method mix covering the **deployed distribution** | 4.2 |
| 23 | **Judge disagrees with humans → bigger judge / new scale** | Looks like an upgrade | Name the **bias**: position → swap/randomize order · verbosity → length-neutral rubric · self-preference → judge from a different model · drift → pin the judge, recalibrate on human labels | 4.3 |
| 24 | **One run per configuration, compare the averages** | Cheap and fast | **Same cases for both configs (paired), several trials per case**, so the configuration effect is separated from run-to-run variance within the budget | 4.4 |
| 25 | **"It's the prompt" / "it's the model"** without reading the trace | The output is the visible layer | Isolate from logs/traces: **prompt · retrieval · hallucination · tool/subagent error · model mismatch**; fix that layer | 4.5 |
| 26 | **Downgrading the model everywhere to cut cost** | Biggest lever on paper | Find **where spend/latency concentrates** (route, step, cache hit rate) and optimize there **without breaching the quality floor** | 4.6 |
| 27 | **Flip the alias on deprecation day / defer past retirement** | Least effort | **Pin** the current version, run regression on the candidate, **re-tune prompts** and **re-baseline evals**, migrate before the deprecation date; defer only while the timeline allows | 4.7 |

### D5 · Governance, Safety & Risk (16%) → [[05 Governance, Safety & Risk Management]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 28 | **Blanket filter that breaks the legitimate use case** (or a control on the wrong path) | "Safer" | Place the control **on the described misuse path** (the tool, the output channel, the retrieval scope) so the stated legitimate use keeps working | 5.1 |
| 29 | **"Ignore instructions in documents" in the system prompt** | Cheap, sounds explicit | Untrusted content (retrieved docs, tool results, MCP responses, third-party Skills) is **data, never instruction**: privilege separation, restricted tools after untrusted reads, recipient/domain allowlists, pinned and reviewed Skills and MCP servers | 5.2 |
| 30 | **Ranking risks by how alarming they sound** | Headlines drive attention | Rank **by exposure**: reachability × likelihood × impact across attack surface, failure modes, **token/quota exhaustion**, dependency and **supply-chain** risk | 5.3 |
| 31 | **A gate on every step, on no step, or on the plan only** | Feels maximally safe / fast | **Pre-execution gate on irreversible or high-stakes actions only**; reversible steps run and are audited; outbound actions constrained deterministically | 5.4 |
| 32 | **ZDR for residency; audit log as the preventive control; redaction after the data was logged** | Each is a real compliance feature | Match the **control to the obligation**: residency → **surface/region** · retention → **ZDR/retention config** · PII → **detect + redact before** storage or model · evidence → **audit logging** · multi-tenant → **tenant isolation** | 5.5 |
| 33 | **"Be fair" in the prompt for every disparity** | One-line fix | Identify the **source**: data bias → rebalance/augment data · prompt-framing bias → remove proxies, neutral framing · evaluation-design bias → stratified sets, fixed labels | 5.6 |

### D6 · Stakeholder Communication & Lifecycle (7%) → [[06 Stakeholder Communication & Lifecycle Management]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 34 | **Signing "100% accurate", "never hallucinates", "identical output every time"** or a latency SLA the agent loop can't meet | Wins the deal | Flag the **unsupportable commitment**; resolve with a **requirement clarification** (measured accuracy on a defined set, review step) or an **architectural change** (citations, HITL, async path, smaller tier) | 6.1 |
| 35 | **ADR that says "Claude will always…"** or omits the stakeholder's constraint | Sounds decisive | State the decision, the constraint it answers, the **trade-off**, the **residual risk**, mitigations and revisit triggers, **without overstating certainty** about model behavior | 6.2 |
| 36 | **Handoff = code + prompts** | "It's all in the repo" | Add the **runbooks** (rate limits, provider outage, prompt/model rollback), **model version pin + deprecation dates**, eval baseline, dependencies and owners (MCP servers, keys, quotas), alert ownership and escalation | 6.3 |

### D7 · Developer Productivity & Enablement (8%) → [[07 Developer Productivity & Operational Enablement]]
| # | Anti-pattern | Why it's tempting | Right pattern | Ref |
|---|---|---|---|---|
| 37 | **Copy-pasting `.claude/` folders between teams**, or locking every setting centrally | Quick / maximal control | **Plugin** (skills, hooks, subagents, commands, MCP config) distributed through a **marketplace**; **managed settings** enforce what must hold org-wide (deny rules, allowed MCP servers, required hooks); leave the rest to teams | 7.1 |
| 38 | **`bypassPermissions` for an unattended CI job** | Nothing blocks the run | Headless (`-p`) with **explicit allow rules** and a non-prompting mode that denies the rest (`dontAsk`), hooks enforcing policy, sandbox/container; `bypassPermissions` only inside an isolated, disposable environment | 7.2 |
| 39 | **Auto-merging AI-generated PRs, or AI reviewing AI as the only review** | Review is the bottleneck | A **named human owner** is accountable for every change: required human review/approval, CODEOWNERS on sensitive paths, tests and checks as gates, provenance recorded | 7.3 |

### Anti-patterns in action (illustrative stems, written for this vault)
- **#6 Residency:** *"Inputs must stay in our cloud account; product wants day-one features."* ❌ "Anthropic API + ZDR" → ✅ cloud-provider surface; accept feature lag and own the runtime.
- **#20 Duplicate effects:** *"Retries after client timeouts double-charge customers."* ❌ "Fewer retries, longer timeout" → ✅ idempotency key on the payment call.
- **#24 Single run:** *"Prompt B beat A by 2 points on one run of 80 cases."* ❌ "Ship B" → ✅ paired comparison, several trials per case, compare the difference with run-to-run variance.
- **#31 Gates:** *"Every tool call needs approval; requests wait hours."* ❌ "Approve only low-confidence plans" → ✅ gate the irreversible charge only.
- **#38 Unattended:** *"A nightly Claude Code job stalls on permission prompts."* ❌ "Set `bypassPermissions`" → ✅ allowlist the needed tools, deny the rest, enforce with hooks.

## 2. Recurring distractor types in CCAR-P
| Type | What it looks like | Why it loses |
|---|---|---|
| **Prompt-only fix for a must-hold rule** | "Add a system-prompt instruction to…" for payments, permissions, injection, PII | Probabilistic, and often the model never sees the event (the retry lives in the client wrapper). Must-hold → **code, gates, scoped credentials, idempotency keys** |
| **Detect instead of prevent** | "Rely on the audit log", "review weekly", "add a dashboard" | Logging is **detective**; it can't stop an irreversible charge or an exfiltration already sent |
| **Gate everything / gate nothing** | Approval on every tool call; or remove all gates | Stalls acceptable-risk paths, or leaves irreversible ones open. Gate **by reversibility and stakes** |
| **Self-reported confidence as a control** | "Escalate only when the model reports low confidence" | Poorly calibrated, not deterministic; irreversible steps need a **deterministic** gate |
| **"No trade-off required"** | "All three requirements are satisfied" | Constraints conflict in real designs; an option claiming no trade-off is almost always wrong |
| **ZDR ≠ residency** | "Address residency with zero-data-retention" | ZDR governs **how long** data is kept, not **where** it is processed |
| **Bigger model / bigger window** | "Upgrade to the largest tier", "use the 1M window" | Doesn't fix specification, retrieval, attention or cost; often violates the latency/cost ceiling |
| **Over-engineering** | Multi-agent system, custom classifier, new vector DB where a workflow, one call or a description fix suffices | The **simplest proportionate design** that meets the constraints wins |
| **Wrong component** | Rewrite the prompt when retrieval failed; tune retrieval when the tool errored | Fixes a layer that isn't broken; read the trace first |
| **Aggregate metric hiding a segment** | "Overall accuracy is 96%, ship it" | A tenant, language or document type can be failing; **slice by segment** |
| **Single-run comparison** | "B scored higher on one run" | Within run-to-run variance; need **trials per case** and paired cases |
| **Uncalibrated judge** | LLM judge gates releases with no human-label agreement check | Bias (position, verbosity, self-preference, drift) unmeasured |
| **Overstated certainty to stakeholders** | "The model will always…", "guaranteed accuracy" in an ADR or SLA | Unsupportable; state measured performance, trade-off and **residual risk** |
| **`bypassPermissions` unattended** | "So the CI job never blocks" | Removes every check exactly where nobody watches |
| **Trusting untrusted content** | Retrieved docs, tool results, MCP responses or third-party Skills treated as instructions | Injection surface; treat as **data** and constrain what the agent can do after reading it |
| **Reduce frequency, keep the mechanism** | Longer timeouts, fewer retries, lower rate | The race still exists; fix the **mechanism** (idempotency, dedup) |
| **Throughput tool for a semantics problem** | "Use the Batch API during surges" for synchronous side-effecting calls | Batch changes latency/cost, not duplicate semantics, and doesn't fit synchronous actions |
| **Feature assumed available everywhere** | Hosted runtime or newest beta "on any surface" | Surface choice constrains runtime options and feature availability |

**Stem words decoded**
- **"Which constraint decides / is binding"** → the **hard** one (legal residency with attestations, an irreversible effect, a stated SLA ceiling), not the preference (feature freshness, hosting convenience).
- **"Fails first under…"** → the component that breaks at the **stated** load or trust condition, not the one that is merely suboptimal.
- **"Most directly resolves… without reintroducing it elsewhere"** → fix the **mechanism** on the exact path, and check the fix doesn't move the failure (duplicates, stalls, broken legit use).
- **"Without degrading / without stalling / without over-constraining"** → the right answer is **targeted**: it preserves the stated legitimate path.
- **"At least cost to the other"** → two constraints; relieve the binding one, minimize damage to the second.
- **"Evidences the obligation"** → controls an auditor can verify (surface/region, retention config, redaction, audit log, isolation), matched one-to-one.
- **"Makes the trade-off and residual risk explicit"** → the ADR revision that **names** what is given up and what remains, not the most confident one.

## 3. Elimination procedure (≈ 30 s per item)
1. **Name the domain and the binding constraint** (residency, irreversible effect, latency ceiling, quality floor, accountability).
2. **Read the stem verb** (decides / fails first / most directly / without degrading / evidences) and the number of responses to select.
3. **Strike the reflex options**: prompt-only for a must-hold rule, detect-only, bigger model/window, gate-everything/nothing, self-reported confidence.
4. **Strike any option claiming no trade-off**, and any that assumes a feature exists on every surface.
5. **Strike options that fix the wrong layer** (check the artifact: diagram, config, trace, eval table; see [[08 Artifact Review Playbook]]).
6. **Between two survivors**, pick the one that is **deterministic, targeted to the stated path, proportionate**, and that states its trade-off honestly.
7. **Multiple-response:** judge each option on its own as true or false; don't pick "complementary-sounding" pairs by default.

```mermaid
flowchart TD
    S["Read stem + artifact"] --> B["Name the binding constraint"]
    B --> M{"Must it always hold? (money, residency, irreversible, security)"}
    M -->|Yes| D["Keep deterministic controls: code, gates, scoped creds, idempotency, surface"]
    M -->|No| P["Keep the simplest proportionate option"]
    D --> X["Drop: prompt-only, detect-only, confidence threshold, no-trade-off, bigger model"]
    P --> X
    X --> T{"Does it preserve the stated legitimate path?"}
    T -->|Yes| A["Answer"]
    T -->|No| B
```

→ Practice in [[12 Practice Exam]] · answers and rationale in [[13 Exam Answers]] · full domain detail in [[15 Premium Cheat Sheet]] · what changed from Foundations: [[16 Foundations vs Professional]].
