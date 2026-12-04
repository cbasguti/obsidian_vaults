---
tags: [ccdv-p, moc]
---
# CCDV-P: Claude Certified Developer – Professional

> ✅ **Scope:** this vault covers the **Developer Professional (CCDV-P)** exam only, following the official **exam guide v1.0 (effective November 2026)**. Notes 01–08 follow the 8 exam domains using the guide's own numbering. Note 09 covers the traps. Notes 10–16 are for review, practice and planning.
> The **Foundations (CCDV-F) scope is assumed knowledge**. It lives in the separate `Claude-Developer-Foundations` vault. What changes between the two exams: [[16 Foundations vs Professional]].

## Exam facts (CCDV-P)
- **70 items**: 60 scored + 10 unscored. Unscored items aren't identified, so give every item your full effort.
- **Scenario-based** multiple-choice and multiple-response. Each item says how many answers to select.
- **120 min** (≈ 1:43 per item: faster pace than Foundations or Architect)
- **Pass = scaled 720** on a 100–1,000 scale. The cut score is criterion-referenced, so 720 does **not** mean 72%.
- **$175** · Pearson VUE (OnVUE online or a test centre) · no prerequisites (Foundations recommended)
- The score report gives pass/fail, your scaled score and percent-correct per domain. Domain percentages don't decide pass/fail.
- Valid **12 months**. On-time renewal is a **free, non-proctored** assessment on the Partner Academy. If the credential lapses, you retake the full exam at full fee.
- Retakes: wait 14 days after the 1st fail, 30 after the 2nd, 90 after the 3rd. Maximum 4 attempts in 12 rolling months.
- Typical candidate: senior/staff engineers, SRE/platform engineers and solutions engineers who **operate** Claude systems in production. They own SLOs, respond to incidents, control spend across tenants, harden agents, and direct fleets of coding agents.

> [!info] 7 December 2026 guide refresh
> Secondary sources say the 7 Dec 2026 refresh covers Associate, Developer Foundations and Architect Professional, and that **Developer Professional stays on v1.0**. Anthropic hasn't confirmed this, so check the exam page on the Partner Academy before you book.

## CCDV-P domains (by weight)
| # | Domain | Weight | ≈ Scored items | Note |
|---|---|---|---|---|
| D2 | Production Integration, Reliability & Knowledge Grounding | **20%** | 12 | [[02 Production Integration, Reliability & Knowledge Grounding]] |
| D1 | Advanced Agent Architecture & Orchestration | **17%** | 10 | [[01 Advanced Agent Architecture & Orchestration]] |
| D3 | Observability & Production Monitoring | 12% | 7 | [[03 Observability & Production Monitoring]] |
| D5 | Evaluation Engineering & QA | 12% | 7 | [[05 Evaluation Engineering & QA]] |
| D7 | Runtime Guardrails & Production Security | 11% | 7 | [[07 Runtime Guardrails & Production Security]] |
| D4 | Advanced Debugging & Incident Response | 10% | 6 | [[04 Advanced Debugging & Incident Response]] |
| D8 | Agent Fleet Operations for Software Delivery | 10% | 6 | [[08 Agent Fleet Operations for Software Delivery]] |
| D6 | Cost & Latency Optimization at Scale | 8% | 5 | [[06 Cost & Latency Optimization at Scale]] |

> D2 + D1 ≈ **37%**. The other six domains each carry 8–12%, so the weight is spread out and **no domain is safe to skip**. D3 + D4 + D5 (observe → debug → evaluate) together make up another 34%.

## Notes
- [[15 Premium Cheat Sheet]] ⭐: **full CCDV-P review** for the day before the exam
- [[16 Foundations vs Professional]] ⭐: what Foundations already covered, what goes deeper, what's new
- Domain notes:
  - [[01 Advanced Agent Architecture & Orchestration]] · [[02 Production Integration, Reliability & Knowledge Grounding]]
  - [[03 Observability & Production Monitoring]] · [[04 Advanced Debugging & Incident Response]] · [[05 Evaluation Engineering & QA]]
  - [[06 Cost & Latency Optimization at Scale]] · [[07 Runtime Guardrails & Production Security]] · [[08 Agent Fleet Operations for Software Delivery]]
- [[09 Anti-Patterns & Distractors]] ⭐: the recurring wrong answers and how to eliminate them
- [[10 Cheat Sheet]]: traps and facts, rapid-fire
- [[11 Flashcards]]: Q::A cards (Spaced Repetition plugin)
- [[12 Practice Exam]] · [[13 Exam Answers]]: 70-question mock exam with the real domain split
- [[14 2-Day Plan]]: intensive study plan

## Exam-day heuristics (Professional)
1. **Classify the failure before acting.** Rate limit, length stop, refusal and context-window stop are different classes with different fixes. One undifferentiated retry path is a root cause, not a fix (official sample 1).
2. **Irreversible or must-always-hold → deterministic control outside the model.** Use hooks, allowlists, scoped permissions and approval gates. A stronger prompt is not a boundary, and logging detects but doesn't prevent (sample 3).
3. **Untrusted content is data.** Break the trifecta: private data + untrusted input + external communication. Remove one leg with an enforceable control.
4. **Calibrate before you trust.** LLM judges and AI code reviewers start in shadow mode and are measured against human labels. They get gating authority only once agreement is acceptable (sample 2).
5. **Ship changes progressively.** Shadow → canary → percentage rollout, with a rollback path. Model migrations and prompt changes go through regression evals first.
6. **In an incident, mitigate first.** Roll back or degrade gracefully, communicate, then find the root cause. Close the loop with a regression eval, new monitoring and a blameless postmortem.
7. **Find the binding constraint before optimizing.** It might be rate limits, token throughput, batch economics, TTFT or total latency. Measure it, then pick the matching lever.
8. **Look at cohorts, not single traces or averages.** Systemic issues show up in sampled, aggregated failure cohorts and percentiles, not in one trace or a mean.
9. **Pick the proportionate fix for the stated cause.** Bigger model, new infrastructure or a rewrite are usually distractors when a targeted change addresses the evidence.
