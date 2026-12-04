---
tags: [ccar-f, plan]
---
# 12 2-Day Plan (exam mode)
Back: [[00 Home]]

> Strategy: **D1 Agentic (27%) + D3 Claude Code (20%) + D4 Prompt/Structured (20%) ≈ 67%**. But every domain is ≥ 9 items, and all questions sit inside scenarios, so learn the domains first and then practise *by scenario*.

## Day 1: Domains
| Block | What | Time |
|---|---|---|
| 1 | [[01 Agentic Architecture & Orchestration]]: loops, coordinator/subagents, hooks vs prompts | 90 min |
| 2 | [[03 Claude Code Configuration & Workflows]]: CLAUDE.md hierarchy, commands/skills/rules, plan mode, `-p` in CI | 60 min |
| 3 | [[04 Prompt Engineering & Structured Output]]: criteria, few-shot, tool_use + schema, validation-retry, Batches | 60 min |
| 4 | [[02 Tool Design & MCP Integration]] | 45 min |
| 5 | [[05 Context Management & Reliability]] | 45 min |
| 6 | New flashcards in [[09 Flashcards]] (D1/D3/D4 first) | 30 min |
| 7 | Sleep well 😴 | — |

## Day 2: Scenarios and simulation
| Block | What | Time |
|---|---|---|
| 1 | [[06 Exam Scenarios]]: all 6 playbooks (you'll get 4) | 45 min |
| 2 | [[07 Anti-Patterns & Distractors]]: learn the wrong-answer types | 30 min |
| 3 | **Full exam** [[10 Practice Exam]], timed (120 min, no notes) | 120 min |
| 4 | Grade with [[11 Exam Answers]] and score yourself per domain; re-read the weak domain notes | 60 min |
| 5 | [[13 Premium Cheat Sheet]] (full review) + [[08 Cheat Sheet]] | 60 min |
| 6 | Flashcards: only the cards you missed | 30 min |

## Before the exam (exam day)
- Read only §2, §3 and §12 of [[13 Premium Cheat Sheet]] (or [[08 Cheat Sheet]] + the 8 heuristics in [[00 Home]]).
- **Read the scenario setup carefully**: tool names, targets (80% first-contact resolution, $500 limit) and constraints are reused in the questions.
- For each question: (1) name the root cause, (2) eliminate fixes aimed at a different component, (3) eliminate over-engineered and prompt-only options, (4) pick the proportionate, deterministic-where-needed fix.
- Keywords: *must always / guaranteed* → hook or programmatic gate · *best first step* → descriptions/criteria/prompt before infrastructure · *hangs in CI* → `-p` · *overnight* → Batch · *blocking* → sync · *team-shared* → project files · *scattered files* → `.claude/rules/` globs.
- Multiple-response: select exactly the number asked.
- Flagged question: max ~3 min, then move on and come back at the end.
