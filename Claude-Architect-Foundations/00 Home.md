---
tags: [ccar-f, moc]
---
# CCAR-F: Claude Certified Architect – Foundations

> ✅ **Scope:** this vault covers the **Architect Foundations (CCAR-F)** exam only, following the official **exam guide v1.1 (November 2026)**. Notes 01–05 follow the 5 exam domains using the guide's own numbering. Notes 06–07 cover the scenarios and the traps. Notes 08–13 are for review, practice and planning.

## Exam facts (CCAR-F)
- **60 items**: multiple-choice and multiple-response. Each item says how many answers to select.
- **4 scenarios drawn at random from a bank of 6.** Each scenario frames a set of questions. See [[06 Exam Scenarios]].
- **120 min** (≈ 2 min per item)
- **Pass = scaled 720** on a 100–1,000 scale. The cut score is criterion-referenced, so 720 does **not** mean 72%.
- **$125** · Pearson VUE (OnVUE online or a test centre) · valid **12 months**
- The score report gives pass/fail, your scaled score and percent-correct per domain.
- Retakes: wait 14 days after the 1st fail, 30 after the 2nd, 90 after the 3rd. Maximum 4 attempts in 12 months.
- Typical candidate: 6+ months building with the Claude API, Agent SDK, Claude Code and MCP.

## CCAR-F domains (by weight)
| # | Domain | Weight | ≈ Items | Note |
|---|---|---|---|---|
| D1 | Agentic Architecture & Orchestration | **27%** | 16 | [[01 Agentic Architecture & Orchestration]] |
| D3 | Claude Code Configuration & Workflows | **20%** | 12 | [[03 Claude Code Configuration & Workflows]] |
| D4 | Prompt Engineering & Structured Output | **20%** | 12 | [[04 Prompt Engineering & Structured Output]] |
| D2 | Tool Design & MCP Integration | 18% | 11 | [[02 Tool Design & MCP Integration]] |
| D5 | Context Management & Reliability | 15% | 9 | [[05 Context Management & Reliability]] |

> D1 + D3 + D4 ≈ **67%** of the exam. Every domain is still worth ≥ 9 items, so no domain is safe to skip (unlike Developer Foundations).

## The 6 scenarios (4 appear per sitting)
| # | Scenario | Primary domains |
|---|---|---|
| 1 | Customer Support Resolution Agent | D1 · D2 · D5 |
| 2 | Code Generation with Claude Code | D3 · D5 |
| 3 | Multi-Agent Research System | D1 · D2 · D5 |
| 4 | Developer Productivity with Claude | D2 · D3 · D1 |
| 5 | Claude Code for Continuous Integration | D3 · D4 |
| 6 | Structured Data Extraction | D4 · D5 |

Full playbook: [[06 Exam Scenarios]].

## Notes
- [[13 Premium Cheat Sheet]] ⭐: **full CCAR-F review** for the day before the exam
- [[14 Developer vs Architect]] ⭐: what changes from Developer Foundations (passed) to Architect Foundations: keep, drop, new
- Domain notes:
  - [[01 Agentic Architecture & Orchestration]] · [[02 Tool Design & MCP Integration]] · [[03 Claude Code Configuration & Workflows]]
  - [[04 Prompt Engineering & Structured Output]] · [[05 Context Management & Reliability]]
- [[06 Exam Scenarios]] ⭐: what each scenario asks and how to answer it
- [[07 Anti-Patterns & Distractors]] ⭐: the 28 anti-patterns in the guide and the recurring wrong-answer types
- [[08 Cheat Sheet]]: traps and numbers, rapid-fire
- [[09 Flashcards]]: Q::A cards (Spaced Repetition plugin)
- [[10 Practice Exam]] · [[11 Exam Answers]]: 60-question mock exam (10 per scenario) with the real domain split
- [[12 2-Day Plan]]: intensive study plan

## Exam-day heuristics (Architect)
1. **Find the root cause before choosing a fix.** The right answer fixes *the stated cause*. Fixes for a different component are distractors (e.g. blaming the synthesis agent when the coordinator decomposed too narrowly).
2. **Pick the proportionate first step.** For "best first step", choose the cheapest fix that addresses the cause, such as better tool descriptions or explicit criteria. Classifiers, routing layers and new infrastructure come later.
3. **Use deterministic controls when compliance must be guaranteed.** Hooks and programmatic prerequisites beat prompts, because prompts have a non-zero failure rate.
4. **Subagents start blank.** Pass everything they need in the prompt. Parallel means several Task calls **in one response**.
5. **Structure beats prose.** That applies to errors (category, retryable, partial results), handoffs, claim–source mappings and outputs (tool + JSON schema).
6. **Use concrete criteria and examples.** Avoid vague adjectives: "be conservative" doesn't work, while explicit report/skip criteria plus 2–4 few-shot examples do.
7. **Don't trust proxy signals.** Sentiment, the model's self-reported confidence, aggregate accuracy and bigger context windows don't measure the thing you care about.
8. **Fresh eyes review.** Use an independent instance and multi-pass review (per-file passes, then a cross-file pass), not self-review or majority voting.

> [!warning] Exam vs. current product
> The exam is written against the guide. Use its terms: the **Task** tool spawns subagents, MCP has **two scopes** (`.mcp.json` project vs `~/.claude.json` user), and `tool_choice` **"any"/forced** are valid answers. Some of these details have since changed in the shipping product. Domain notes flag the changes as "⚠️ Product note", but on the exam, answer by the guide.
