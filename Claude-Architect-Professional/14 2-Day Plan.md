---
tags: [ccar-p, plan]
---
# 14 2-Day Plan (exam mode)
Back: [[00 Home]] · Coming from Foundations: [[16 Foundations vs Professional]]

> Strategy: **D3 Integration (21%) + D1 Solution Design (18%) + D4 Evaluation (17%) + D5 Governance (16%) ≈ 72%**. But D6 + D7 are only 6 skills for ≈ 9 items, so they're the cheapest points on the exam. You already know CCAR-F (assumed scope) and CCDV-P (heavy overlap with D3/D4/D5), so put the time into what's **new**: deployment surfaces, compliance controls, risk ranking, stakeholder artifacts and reading artifacts.

## Day 0 (30 min, the evening before Day 1)
| Block | What | Time |
|---|---|---|
| 1 | [[16 Foundations vs Professional]]: what changes, and your study priorities | 20 min |
| 2 | Re-read the 10 heuristics in [[00 Home]] | 10 min |

## Day 1: Domains
| Block | What | Time |
|---|---|---|
| 1 | [[03 Integration]]: least privilege, auth posture, retrieval architecture, connection mechanism, reliability controls | 90 min |
| 2 | [[01 Solution Design & Architecture]]: delegation, pattern selection, decomposition, value decisions, **deployment surface & runtime** | 75 min |
| 3 | [[05 Governance, Safety & Risk Management]]: injection surface, risk ranking, HITL by reversibility, **compliance controls**, bias | 75 min |
| 4 | [[04 Evaluation, Testing & Optimization]]: coverage gaps, evals from business decisions, judge bias, trials per case, migration | 60 min |
| 5 | [[02 Claude Models, Prompting & Context Engineering]]: tier, prompt diagnosis, caching, context lifecycle | 45 min |
| 6 | [[06 Stakeholder Communication & Lifecycle Management]] + [[07 Developer Productivity & Operational Enablement]] | 45 min |
| 7 | New flashcards in [[11 Flashcards]] (D3/D1/D5 first) | 30 min |
| 8 | Sleep well 😴 | — |

## Day 2: Artifacts and simulation
| Block | What | Time |
|---|---|---|
| 1 | [[08 Artifact Review Playbook]]: one reading procedure per artifact type | 30 min |
| 2 | [[09 Anti-Patterns & Distractors]]: learn the wrong-answer types | 30 min |
| 3 | **Full exam** [[12 Practice Exam]], timed (120 min, no notes, ≈ 1:43 per item) | 120 min |
| 4 | Grade with [[13 Exam Answers]] and score yourself per domain; re-read the notes for any domain under 70% | 60 min |
| 5 | [[15 Premium Cheat Sheet]] (full review) + [[10 Cheat Sheet]] | 60 min |
| 6 | Flashcards: only the cards you missed | 30 min |

## Before the exam (exam day)
- Read only §2, §3 and §12 of [[15 Premium Cheat Sheet]] (or [[10 Cheat Sheet]] + the 10 heuristics in [[00 Home]]).
- Allow ≈ 135 min of seat time (check-in + 120 min). Valid government photo ID with the exact registration name. Clear desk, no second monitor, no browser translation.
- For each item: (1) read the question line, (2) name the **binding constraint**, (3) find the detail in the **artifact** that breaks it, (4) eliminate prompt-only, detect-only, gate-everything, confidence-gate and "no trade-off" options, (5) pick the simplest deterministic-where-needed answer.
- Keywords: *residency / inside our cloud* → deployment surface inside the boundary (not ZDR) · *retried and duplicated* → idempotency key · *irreversible / immediate charge* → pre-execution gate on that step only · *went undetected* → missing signal · *judge disagrees with humans* → name the bias, calibrate · *two configs, small difference* → paired cases + several trials · *deprecation date* → pin/re-baseline/re-tune within the timeline · *99.9% accuracy* → per-segment SLA + review path + agreed measurement · *runs unattended* → managed settings, no `bypassPermissions` · *retrieved documents / MCP / third-party Skill* → treat as data, cut privileges.
- Multiple-response: select exactly the number asked. No partial credit.
- Flagged item: max ~3 min, then move on and come back at the end. 10 items are unscored, but you can't tell which ones.
