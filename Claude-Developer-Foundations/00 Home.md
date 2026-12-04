---
tags: [ccdv-f, moc]
---
# CCDV-F — Claude Certified Developer: Foundations

> ✅ **Scope:** this vault covers the **Foundations (CCDV-F)** exam only. Notes 01–08 follow the 8 exam domains; 09–14 are review, practice and planning tools.

## Exam facts (CCDV-F)
- **53 items** · single-answer and multiple-response; each item says how many to choose
- **120 min** (≈ 2:15 per item) · pass = **720** (on a 1,000 scale) · **$125**
- Scenario-based questions with plausible distractors: pick the answer that fits *this* scenario, not just a true statement

## CCDV-F domains (by weight)
| # | Domain | Weight | ≈ Items | Note |
|---|---|---|---|---|
| 2 | Applications & Integration | **33.1%** | 18 | [[01 Applications & Integration]] |
| 5 | Model Selection & Optimisation | **16.8%** | 9 | [[02 Model Selection & Optimisation]] |
| 1 | Agents & Workflows | **14.7%** | 8 | [[03 Agents & Workflows]] |
| 6 | Prompt & Context Engineering | 11.0% | 6 | [[05 Prompt & Context Engineering]] |
| 8 | Tools & MCP | 10.6% | 5 | [[04 Tools & MCP]] |
| 7 | Security & Safety | 8.1% | 4 | [[06 Security & Safety]] |
| 3 | Claude Code | 3.1% | 2 | [[07 Claude Code]] |
| 4 | Eval, Testing & Debugging | 2.6% | 1 | [[08 Eval Testing Debugging]] |

> Applications + Model Selection + Agents ≈ **65%** of the exam. Master those first.

All domains condensed in one place: [[14 Premium Cheat Sheet]] ⭐.

## Notes
- [[14 Premium Cheat Sheet]] ⭐ — **full CCDV-F review** for the day before the exam
- Domain notes:
  - [[01 Applications & Integration]] · [[02 Model Selection & Optimisation]] · [[03 Agents & Workflows]] · [[04 Tools & MCP]]
  - [[05 Prompt & Context Engineering]] · [[06 Security & Safety]] · [[07 Claude Code]] · [[08 Eval Testing Debugging]]
- [[09 Cheat Sheet]] — quick facts and common traps
- [[10 Flashcards]] — Q::A cards (Spaced Repetition plugin)
- [[11 Practice Exam]] · [[12 Exam Answers]] — 53-question mock exam with the real domain split
- [[13 2-Day Plan]] — intensive study plan

## Exam-day heuristics (Foundations)
1. **The API is stateless**: memory, history and state live in your app, not in Claude.
2. **Escalate complexity only when needed**: single call → workflow/chain → agent.
3. **Classify the error before retrying**: 429/500/529 → backoff and retry; 4xx request errors → fix, don't retry.
4. **Pick the model for the job**: the cheapest/fastest one that meets the quality bar; use batching and prompt caching for cost.
5. **Anything that must always hold** → deterministic control outside the model (code, validation, permissions), not just a prompt.
6. **Untrusted content is data, not instructions** (prompt injection); keep secrets server-side.
7. **Read the stem for the constraint** (latency, cost, volume, accuracy, safety) — it usually decides between two "correct" options.
