---
tags: [ccar-p, comparison]
---
# 16 Architect Foundations vs Architect Professional
Back: [[00 Home]] · Full review: [[15 Premium Cheat Sheet]] · Traps: [[09 Anti-Patterns & Distractors]]

> [!tip] Why this note exists
> The CCAR-P guide says the **CCAR-F scope is assumed knowledge**. It won't be taught again, but answer options will rely on it. Professional then asks a different question. Foundations asks whether you can **build and wire** a Claude system correctly: the loop, subagents, tools, Claude Code configuration, prompts and context. Professional asks whether you can **own the whole solution**: choose the surface and runtime, integrate it safely into an enterprise, prove it works, govern its risk, and defend the trade-offs to the business. This note shows what to keep, what goes deeper, what is new, and what you already have from CCDV-P.

---

## 1. At a glance
| | **CCAR-F**: Architect Foundations | **CCAR-P**: Architect Professional |
|---|---|---|
| Guide | v1.1 (Nov 2026) | **v1.1 (effective 7 Dec 2026)** |
| Items | 60 | **70** (60 scored + 10 unscored, not identified) |
| Time | 120 min (≈ 2:00 per item) | 120 min (**≈ 1:43 per item**) |
| Pass | Scaled 720 (100–1,000) | Scaled 720 (100–1,000), criterion-referenced |
| Price | $125 | **$175** |
| Prerequisite | None | None; CCAR-F recommended, its scope **assumed** |
| Format | **4 scenarios drawn from a bank of 6**; each scenario frames a set of questions | **No scenario bank**: every item has its own scenario, often with an **artifact** (diagram, config, trace, eval table, code, ADR, SLA draft) |
| Domains | 5, fairly even (27% down to 15%) | 7, from 21% down to 7%; **39 named skills** |
| Experience | ≈ 6 months building with the API, Agent SDK, Claude Code and MCP | **3+ years** architecture or platform engineering + **6+ months with Claude in production** |
| Central question | "Can you **diagnose the root cause** and pick the proportionate, reliable fix?" | "**Should we build it this way**, under these constraints, and can you **defend the trade-off**?" |
| Typical stem | "Most likely root cause?" / "Most effective fix?" / "Best first step?" | "Which constraint **decides** the architecture and what trade-off must the firm accept?" / "Which control **evidences** the obligation?" / "What is **missing** from this artifact?" |
| Depth of API details | Low: streaming, caching details, rate limits, pricing, auth **out of scope** | **Back in scope** at the architecture level: caching, rate limits and retries, auth, RAG, deployment surfaces, compliance controls |
| Claude Code | **20%** of the exam (its own domain) | Part of an **8%** domain (D7), seen from the org level: plugins, managed settings, permission modes |

---

## 2. How the domains map
```mermaid
flowchart LR
    subgraph AF["Architect Foundations (5 domains)"]
        F1["D1 Agentic Architecture 27%"]
        F2["D2 Tool Design & MCP 18%"]
        F3["D3 Claude Code Config 20%"]
        F4["D4 Prompt Eng. & Structured Output 20%"]
        F5["D5 Context Mgmt & Reliability 15%"]
    end
    subgraph AP["Architect Professional (7 domains)"]
        P1["D1 Solution Design 18%"]
        P2["D2 Models, Prompting & Context 13%"]
        P3["D3 Integration 21%"]
        P4["D4 Evaluation & Optimization 17%"]
        P5["D5 Governance, Safety & Risk 16%"]
        P6["D6 Stakeholders & Lifecycle 7%"]
        P7["D7 Dev Productivity & Enablement 8%"]
    end
    F1 ==> P1
    F1 -. "hooks / gates" .-> P5
    F2 ==> P3
    F3 ==> P7
    F4 --> P2
    F4 -. "review architectures" .-> P4
    F5 --> P2
    F5 -. "escalation, human review" .-> P5
    F5 -. "provenance, sampling" .-> P4
```

| CCAR-F domain (weight) | Where it goes on CCAR-P | What changes |
|---|---|---|
| **D1 Agentic Architecture & Orchestration (27%)** | [[01 Solution Design & Architecture]] (1.3, 1.4), hooks/gates in [[05 Governance, Safety & Risk Management]] (5.4) | From "wire the loop and the Task tool correctly" to "**should this be an agent at all?**" Workflow vs agentic vs augmented-LLM vs Skills-based, where a decomposition fails (task boundaries, control flow, synthesis), and gates placed by reversibility and stakes. |
| **D2 Tool Design & MCP Integration (18%)** | [[03 Integration]] (3.1, 3.2, 3.6, 3.7) | From "write a good tool description, return structured errors" to **least privilege**, credential exposure, confused deputy, **MCP vs API/CLI vs agent-to-agent**, progressive discovery. |
| **D3 Claude Code Configuration & Workflows (20%)** | [[07 Developer Productivity & Operational Enablement]] (8%) | From one repo's CLAUDE.md, rules and commands to the **organization**: plugins, marketplace, managed settings, permission modes, unattended CI, and human ownership of AI code. |
| **D4 Prompt Engineering & Structured Output (20%)** | [[02 Claude Models, Prompting & Context Engineering]] (2.2, 2.3); review ideas in [[04 Evaluation, Testing & Optimization]] | Prompting is now a **cost/quality trade-off**: the technique that fixes the failure *without unnecessary token cost*, prompted reasoning vs native thinking, model tier. |
| **D5 Context Management & Reliability (15%)** | [[02 Claude Models, Prompting & Context Engineering]] (2.4–2.6), [[04 Evaluation, Testing & Optimization]], [[05 Governance, Safety & Risk Management]] | Long-context basics become **token economics and caching**, and the context lifecycle (context editing, memory tool, compaction). Escalation and human review become formal **HITL checkpoints** and **evaluation design**. |
| *(not on CCAR-F)* | [[04 Evaluation, Testing & Optimization]] (17%) | **New domain.** Coverage gaps, evals derived from business decisions, judge bias, experimental design, model migration. |
| *(not on CCAR-F)* | [[05 Governance, Safety & Risk Management]] (16%) | **New domain.** Prompt injection, risk ranking, compliance controls, bias. |
| *(not on CCAR-F)* | [[06 Stakeholder Communication & Lifecycle Management]] (7%) | **New domain.** SLAs, ADRs, handoff packages. |
| *(not on CCAR-F)* | 1.5, 1.6 in [[01 Solution Design & Architecture]] | **New:** value-based decisions under cost/SLA ceilings, deployment surface and agent runtime. |

> **Bottom line:** on CCAR-F, wiring (D1 + D3) was ≈ 47% of the exam. On CCAR-P, ≈ 40% of the exam (D4 + D5 + D6) is in domains **that didn't exist on CCAR-F**, and Integration grew into the largest domain.

---

## 3. What carries over unchanged ✅
These rules still apply; you can rely on them as-is. They now show up as *reasons* inside bigger decisions.

| From CCAR-F | Where it shows up on CCAR-P |
|---|---|
| "Must always hold → hook or programmatic prerequisite, not a prompt" | Idempotency keys (3.8), deterministic gates (5.4), guardrails (5.1), managed settings (7.1) |
| Proportionate first step; don't over-engineer | Pattern selection (1.3), value-based decisions (1.5), binding constraint (3.3) |
| Subagents start blank; the coordinator owns routing and synthesis | Decomposition review (1.4): find where task boundaries, control flow or **result synthesis** fail |
| Good tool descriptions, few overlapping tools, scoped tools per agent | Least privilege and minimal footprint (3.1) |
| Structured errors; access failure ≠ valid empty result | Monitoring gaps (3.4) and root-cause isolation (4.5) |
| Self-reported confidence and sentiment are poor triggers | HITL placement (5.4): confidence is **not a control** for irreversible actions (sample 3) |
| Independent reviewer instance, multi-pass review | LLM-as-judge design (4.3), AI-code accountability (7.3) |
| Stratified sampling; a 97% aggregate can hide a failing segment | Eval coverage (4.1), evals on the deployed distribution (4.2), bias (5.6), per-segment SLAs (6.1) |
| Claim–source mapping, provenance | Groundedness as an eval dimension (4.1), retrieval quality (3.5) |
| `-p` / headless Claude Code in CI, project-scoped config committed to the repo | Headless/CI operation and permission modes (7.2), plugin distribution (7.1) |
| Batch for offline, non-blocking work | Cost optimization (4.6); not for synchronous side effects (sample 2, option C) |

---

## 4. What's new or much deeper on CCAR-P 🆕
Spend most of your study time here.

| Topic | Why it's new | Note |
|---|---|---|
| **Deployment surface & agent runtime** | Anthropic API vs Bedrock / Vertex AI / Foundry; Messages API loop vs self-hosted Agent SDK / headless Claude Code vs Managed Agents. Trade-offs: latency, feature lag, hosting, session state, sandboxing, data custody | [[01 Solution Design & Architecture]] 1.6 |
| **Task delegation by reversibility, stakes, accountability** | Who does what (Claude, human or both) is now a design decision you justify | 1.1 |
| **Value-based decisions** | Pick the option that maximizes measurable business value under a cost or SLA ceiling | 1.5 |
| **Model tier & reasoning effort** | Was a distractor on CCAR-F; now a real skill: the tier that meets *all* binding constraints | [[02 Claude Models, Prompting & Context Engineering]] 2.1, 2.6 |
| **Token economics & caching** | Out of scope on CCAR-F. Now: cache breakpoints, stable content before dynamic content, Skills packaging | 2.4, 2.5 |
| **Context lifecycle** | Context editing, memory tool and compaction for long-running agents | 2.6 |
| **AuthN/AuthZ** | Out of scope on CCAR-F. Now: credential exposure, privilege escalation, per-user identity, confused deputy | [[03 Integration]] 3.2 |
| **Retrieval architecture** | Embeddings were out of scope on CCAR-F. Now: pre-built RAG vs agentic search vs full corpus, contextual retrieval, fallback | 3.5 |
| **Production reliability** | Rate limits were out of scope on CCAR-F. Now: backoff, **idempotency for side-effecting tools**, fallback routing | 3.8 |
| **Connection mechanism, progressive discovery** | MCP vs direct API/CLI vs agent-to-agent; load on demand vs everything up front | 3.6, 3.7 |
| **Monitoring gaps** | Which signal would have caught a silent failure at scale | 3.4 |
| **Evaluation engineering** | Coverage dimensions, evals tied to business decisions, judge bias, trials per case, migration | [[04 Evaluation, Testing & Optimization]] |
| **Prompt injection** | Not in the CCAR-F guide. Now: retrieved docs, tool results, MCP responses and third-party Skills as injection channels | [[05 Governance, Safety & Risk Management]] 5.2 |
| **Risk ranking, compliance controls, bias** | Residency, retention/ZDR, PII redaction, audit logging, tenant isolation; data vs prompt vs eval-design bias | 5.3, 5.5, 5.6 |
| **Stakeholders & lifecycle** | Unsupportable SLAs, ADRs with explicit residual risk, handoff packages | [[06 Stakeholder Communication & Lifecycle Management]] |
| **Org-level Claude Code** | Plugins, marketplace, managed settings, the 6 permission modes, human ownership of AI code | [[07 Developer Productivity & Operational Enablement]] |
| **Artifact-based items** | The guide says scenarios present diagrams, configs, logs/traces, eval results and code | [[08 Artifact Review Playbook]] |

---

## 5. What gets thinner (still assumed, rarely asked directly) 📉
| CCAR-F topic | CCAR-P status |
|---|---|
| `stop_reason` loop mechanics, `tool_use` / `end_turn` | Assumed. It may appear inside a trace, but it is not the skill being tested |
| Task tool syntax, `allowedTools` must include `"Task"`, `AgentDefinition` fields | Assumed. CCAR-P asks whether the **decomposition** is right, not how to spawn |
| CLAUDE.md hierarchy, `@import`, `.claude/rules/` globs, SKILL.md frontmatter | Mostly assumed. D7 moves up to plugins, managed settings and permission modes |
| `.mcp.json` vs `~/.claude.json` scopes, `${ENV}` expansion | Assumed. Reappears as **credential exposure** (3.2) |
| `tool_choice` values, nullable schema fields, validation-retry loops | Assumed. Structured output is now one technique to pick in 2.3 |
| Few-shot counts (2–4), explicit report/skip criteria | Assumed. 2.2 asks you to diagnose **underspecification** without over-constraining |
| Session resume vs fork | Barely relevant. Session state comes back as a **runtime trade-off** (1.6) |
| The 6 scenario playbooks | Gone. No scenario bank; read each item's artifact instead |

> ⚠️ Don't unlearn these. Distractors will still contain Foundations mistakes (a prompt rule for a guarantee, a self-review loop, a vague "be careful" instruction). Professional simply expects you to spot them on the way to the real decision.

---

## 6. Habits from CCAR-F that can trip you up ⚠️
| CCAR-F reflex | Why it's risky on CCAR-P | CCAR-P answer instead |
|---|---|---|
| "Caching, rate limits, embeddings, auth are out of scope, so that option is a distractor" | They are **in scope** now (2.5, 3.8, 3.5, 3.2) | Judge them on the merits against the binding constraint |
| "Bigger / different model is always a distractor" | Model tier selection is a skill (2.1) | It's right when a **binding** latency, cost or quality constraint demands it, and wrong as a fix for authorization, retrieval or prompt bugs |
| "Fix the mechanism; ignore the business" | Value pillars, SLAs and stakeholders are tested (1.5, 6.x) | Tie the choice to the measurable outcome and the stated ceiling |
| "Agents and subagents are the default architecture" | Pattern selection rewards the **simplest** pattern | Single call + structured output, or a workflow, when paths are fixed |
| "Add a human review step" | Gating everything stalls the flow (sample 3) | Gate **only** irreversible or high-stakes steps; constrain the rest deterministically |
| "Log it so we can audit it" | Logging is detective | Prevent: remove the tool, scope the credential, isolate the tenant. Audit logs *evidence* compliance; they don't block the action |
| "Zero data retention solves data concerns" | ZDR governs **how long**, not **where** (sample 1) | Residency → deployment surface inside the boundary |
| "Read the shared scenario setup carefully once" | There is no shared setup | Read **each** stem and its artifact; the decisive detail is in the exhibit |
| "Claude Code is 20%: learn every file path" | It is part of 8%, viewed at org level | Know plugins, managed settings, permission modes, CI safety |
| "Time is ≈ 2 min per item" | ≈ 1:43 per item, with longer artifact stems | Find the binding constraint in the first read; flag and move on at ~3 min |

---

## 7. Coming from CCDV-P (already passed ✅)
CCDV-P covered a lot of the CCAR-P material from the **operator's** seat. CCAR-P asks the same topics from the **architect's** seat: which option to *choose and justify*, not how to run it on call.

| CCDV-P domain | Overlaps with CCAR-P | Shift in perspective |
|---|---|---|
| D2 Production Integration, Reliability & Grounding (20%) | 3.5 retrieval, 3.8 reliability controls | Same toolkit (backoff, idempotency, fallback, RAG). CCAR-P asks which retrieval **architecture** fits the corpus and query pattern |
| D3 Observability & D4 Debugging | 3.4 monitoring gaps, 4.5 root-cause isolation | From "run the incident" to "which instrumentation was **missing** by design" |
| D5 Evaluation Engineering & QA | 4.1–4.4, 4.7 | Very close. CCAR-P adds evals **derived from the business decision** they support |
| D6 Cost & Latency at Scale | 2.4, 2.5, 3.3, 4.6 | Same levers; CCAR-P frames them against a quality floor and an SLA ceiling |
| D7 Runtime Guardrails & Security | 5.1, 5.2, 3.1, 3.2 | Same threats (trifecta, injection). CCAR-P adds **risk ranking** and **compliance mapping** |
| D8 Agent Fleet Operations | 7.1–7.3 | Similar controls; CCAR-P emphasizes org-wide packaging and central enforcement |
| *(none)* | 1.1, 1.5, 1.6, 5.5, 5.6, D6 | **Genuinely new for you:** delegation, value decisions, deployment surfaces, compliance controls, bias, stakeholder artifacts |

---

## 8. Mindset shift in one picture
```mermaid
flowchart TD
    Q["Stem + artifact"] --> F{"CCAR-F reflex:<br/>what is broken in the wiring?"}
    Q --> P{"CCAR-P reflex:<br/>which constraint decides?"}
    P --> BC["Name the binding constraint<br/>(residency, SLA, budget, quality floor, obligation, reversibility)"]
    BC --> S["Simplest design / control that satisfies it"]
    S --> D{"Must it always hold?"}
    D -- yes --> DET["Deterministic: idempotency key, scoped credential,<br/>gate, hook, managed setting, tenant isolation"]
    D -- no --> TR["Proportionate choice + state the trade-off"]
    DET --> R["Reject: prompt-only, detect-only, gate-everything,<br/>confidence gates, 'no trade-off', overstated certainty"]
    TR --> R
```

---

## 9. Study priorities for you (CCAR-F scope + CCDV-P passed)
| Priority | What | Why |
|---|---|---|
| 🔥 1 | [[03 Integration]] | 21% and 8 skills; auth, RAG and reliability were out of scope on CCAR-F |
| 🔥 2 | [[01 Solution Design & Architecture]] | 18%; deployment surface/runtime (1.6) and value decisions are new |
| 🔥 3 | [[05 Governance, Safety & Risk Management]] | 16%; compliance controls, risk ranking and bias are new even after CCDV-P |
| 4 | [[04 Evaluation, Testing & Optimization]] | 17%, but CCDV-P D5 gives you a head start; focus on 4.2 and 4.4 |
| 5 | [[08 Artifact Review Playbook]] + [[09 Anti-Patterns & Distractors]] | The artifact format and the distractor types are what make items hard |
| 6 | [[02 Claude Models, Prompting & Context Engineering]] | 13%; caching and context lifecycle are the new parts |
| 7 | [[06 Stakeholder Communication & Lifecycle Management]] + [[07 Developer Productivity & Operational Enablement]] | ≈ 9 items, only 6 skills: cheap points in a short session |

> **Fast track:** if time is short, compress the [[14 2-Day Plan]] by skimming 02 and 04 (strongest overlap with CCAR-F and CCDV-P). Spend the saved time on 03, 1.6 and 5.5, then on the D3 and D5 questions of the [[12 Practice Exam]].

---

## ✅ Self-check
1. Name four topics that were out of scope on CCAR-F and are skills on CCAR-P.
2. Why is "use zero data retention" wrong for a residency obligation?
3. Which CCAR-F domain shrinks the most, and where does it go?
4. Give two CCAR-F reflexes that become wrong answers on CCAR-P.
5. Which three CCAR-P domains have no CCAR-F counterpart, and what weight do they carry together?
→ Then test yourself in [[12 Practice Exam]].
