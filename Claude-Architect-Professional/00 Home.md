---
tags: [ccar-p, moc]
---
# CCAR-P: Claude Certified Architect – Professional

> ✅ **Scope:** this vault covers the **Architect Professional (CCAR-P)** exam only, following the official **exam guide v1.1 (effective 7 December 2026)**. Notes 01–07 follow the 7 exam domains and the guide's 39 skills (numbered 1.1–7.3 in guide order; the numbering is this vault's). Note 08 is about reading the artifacts the scenarios show you, and note 09 covers the traps. Notes 10–16 are for review, practice and planning.
> The **Architect Foundations (CCAR-F) scope is assumed knowledge**. It lives in the separate `Claude-Architect-Foundations` vault. What changes between the two exams: [[16 Foundations vs Professional]].

## Exam facts (CCAR-P, guide v1.1)
- **70 items**: 60 scored + 10 unscored. Unscored items aren't identified, so give every item your full effort.
- **Scenario-based multiple-choice**. Each item says how many responses to select. There is **no scenario bank** (unlike CCAR-F): every item brings its own scenario, often with an **artifact** to read (diagram, config, logs/traces, eval results, code). See [[08 Artifact Review Playbook]].
- **120 min** (≈ 1:43 per item, the same pace as CCDV-P and faster than CCAR-F)
- **Pass = scaled 720** on a 100–1,000 scale. The cut score comes from a standard-setting study (criterion-referenced), so 720 does **not** mean 72%.
- **$175** (the Pearson price reflects any partner discount) · Pearson OnVUE online or a test centre · no prerequisites (CCAR-F recommended)
- The score report gives pass/fail, your scaled score and percent-correct per domain. Domain percentages don't decide pass/fail.
- Valid **12 months**. On-time renewal is a **free, non-proctored** assessment on the Partner Academy. If the credential lapses, you retake the full exam at full fee. If the content changes a lot, Anthropic may require the full exam anyway.
- Retakes: wait 14 days after the 1st fail, 30 after the 2nd, 90 after the 3rd. Maximum 4 attempts in 12 rolling months, and every attempt is paid.
- Cancel or reschedule: OnVUE up to **1 h** before, test centre up to **48 h** before. Later changes and no-shows forfeit the fee.
- Typical candidate: solution architects, AI/ML engineers, tech leads and senior engineers with **3+ years** in systems architecture or platform engineering and **6+ months with Claude in production**. They own the full lifecycle from discovery to operation and talk risk with security, legal and executives.

> [!info] v1.0 → v1.1 (7 Dec 2026)
> The guide's change log says "revised objectives, descriptions, and sample items". The domains are the same, but the weights moved and the item count went from 63 to 70. **Stakeholder Communication was halved (14% → 7%)**, and Integration (+2), Governance (+2), Solution Design (+1), Evaluation (+1) and Developer Productivity (+1) went up. v1.1 no longer names specific regulations (secondary sources say v1.0 named GDPR, HIPAA and FedRAMP). Compliance is now tested as **architectural controls**. Practice material written for v1.0 (63 items, old weights) is out of date.

## CCAR-P domains (by weight)
| # | Domain | Weight | ≈ Scored items | v1.0 | Note |
|---|---|---|---|---|---|
| D3 | Integration | **21%** | 13 | 19% | [[03 Integration]] |
| D1 | Solution Design and Architecture | **18%** | 11 | 17% | [[01 Solution Design & Architecture]] |
| D4 | Evaluation, Testing, and Optimization | **17%** | 10 | 16% | [[04 Evaluation, Testing & Optimization]] |
| D5 | Governance, Safety, and Risk Management | **16%** | 10 | 14% | [[05 Governance, Safety & Risk Management]] |
| D2 | Claude Models, Prompting, and Context Engineering | 13% | 8 | 13% | [[02 Claude Models, Prompting & Context Engineering]] |
| D7 | Developer Productivity and Operational Enablement | 8% | 5 | 7% | [[07 Developer Productivity & Operational Enablement]] |
| D6 | Stakeholder Communication and Lifecycle Management | 7% | 4 | 14% | [[06 Stakeholder Communication & Lifecycle Management]] |

> D3 + D1 + D4 + D5 ≈ **72%** of the exam. Integration alone (8 skills) is the biggest domain. D6 + D7 are only ≈ 9 items together, but with just 3 skills each they're **cheap points**: learn them, don't skip them.

## The 39 skills at a glance
| Domain | Skills |
|---|---|
| D1 | 1.1 Task delegation Claude ↔ humans · 1.2 End-to-end architecture evaluation · 1.3 Pattern selection · 1.4 Orchestrator/subagent decomposition · 1.5 Value-based decisions · 1.6 Deployment surface & agent runtime |
| D2 | 2.1 Model tier · 2.2 System prompt diagnosis · 2.3 Prompting technique · 2.4 Context composition & token economics · 2.5 Cache breakpoints & reusable packaging · 2.6 Reasoning effort & context lifecycle |
| D3 | 3.1 Least-privilege tools · 3.2 AuthN/AuthZ posture · 3.3 Binding performance constraint · 3.4 Monitoring gaps · 3.5 Retrieval architecture · 3.6 Connection mechanism · 3.7 Progressive discovery vs monolithic · 3.8 Production reliability controls |
| D4 | 4.1 Eval coverage gaps · 4.2 Evals from business processes · 4.3 LLM-as-judge bias · 4.4 Experimental design · 4.5 Root-cause isolation · 4.6 Cost & latency optimization · 4.7 Model version migration |
| D5 | 5.1 Guardrail placement · 5.2 Prompt injection surface · 5.3 Risk ranking · 5.4 Human-in-the-loop checkpoints · 5.5 Compliance controls · 5.6 Bias sources |
| D6 | 6.1 Unsupportable commitments · 6.2 Architecture decision records · 6.3 Operational handoff |
| D7 | 7.1 Packaging Claude Code workflows · 7.2 Agent SDK / Claude Code configuration · 7.3 Accountability for AI-generated code |

## Notes
- [[15 Premium Cheat Sheet]] ⭐: **full CCAR-P review** for the day before the exam
- [[16 Foundations vs Professional]] ⭐: what CCAR-F already covered, what goes deeper, what's new (and what CCDV-P already gave you)
- Domain notes:
  - [[01 Solution Design & Architecture]] · [[02 Claude Models, Prompting & Context Engineering]] · [[03 Integration]]
  - [[04 Evaluation, Testing & Optimization]] · [[05 Governance, Safety & Risk Management]]
  - [[06 Stakeholder Communication & Lifecycle Management]] · [[07 Developer Productivity & Operational Enablement]]
- [[08 Artifact Review Playbook]] ⭐: how to read the diagrams, configs, traces, eval tables and documents in the stems
- [[09 Anti-Patterns & Distractors]] ⭐: the recurring wrong answers and how to eliminate them
- [[10 Cheat Sheet]]: traps and facts, rapid-fire
- [[11 Flashcards]]: Q::A cards (Spaced Repetition plugin)
- [[12 Practice Exam]] · [[13 Exam Answers]]: 70-question mock exam with the v1.1 domain split
- [[17 Practice Exam B]]: 59 extra questions; the study site draws each 70-question exam from both notes
- [[14 2-Day Plan]]: intensive study plan

## Exam-day heuristics (Architect Professional)
1. **Name the binding constraint before reading the options.** Residency, an SLA ceiling, a cost budget, a quality floor or a compliance obligation decides the architecture. The other wishes give way to it (official sample 1).
2. **Pick the simplest design that meets the constraints.** A single call with structured output beats a workflow, a workflow beats an agent, and an agent beats a multi-agent system, unless the stem gives evidence that the simpler design fails.
3. **If it must always hold, enforce it outside the model.** Use idempotency keys, scoped credentials, deterministic gates, hooks and managed settings. A prompt instruction is not a control (sample 2).
4. **Place gates by reversibility and stakes.** Gate the irreversible or high-stakes step before it runs. Let read-only and reversible steps flow. Gating everything is as wrong as gating nothing (sample 3).
5. **Prefer prevention to detection.** Removing a tool, scoping a credential or isolating tenants beats logging, alerting or post-hoc review when the stem asks you to *reduce risk*.
6. **Untrusted content is data.** Retrieved documents, tool results, MCP responses and third-party Skills can carry injected instructions. Shrink what a hijacked agent can reach.
7. **Measure before you change, and on the right population.** Evaluate on the deployed distribution, use several trials per case, calibrate judges against human labels, and slice aggregates by segment.
8. **Reject "no trade-off" and false certainty.** Every surface, runtime, tier or SLA choice costs something. Options that claim otherwise, or that promise deterministic accuracy from a probabilistic system, are distractors.
9. **Self-reported confidence is not a control.** It can't gate irreversible actions or escalations, and it doesn't stand in for an SLA metric.
10. **Reason from the artifact.** The answer is usually in a field, a log line or a number in the exhibit. Find the component that fails first ([[08 Artifact Review Playbook]]).

> [!warning] Exam vs. current product
> The exam is written against guide v1.1, which uses current names: **Microsoft Foundry**, **Claude Managed Agents**, **Agent Skills**, the permission modes `default` / `acceptEdits` / `plan` / `auto` / `dontAsk` / `bypassPermissions`, context editing, the memory tool and compaction. Product details can still change after the guide was published. The domain notes flag those details with "⚠️ Product note", but on the exam, answer by the guide.
