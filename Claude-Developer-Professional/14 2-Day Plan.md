---
tags: [ccdv-p, plan]
---
# 14 2-Day Plan (exam mode)
Back: [[00 Home]]

> Strategy: **D2 Production Integration (20%) + D1 Agent Architecture (17%)** come first. The remaining six domains each carry 8–12%, so none can be skipped. Study D3 → D4 → D5 as one block (observe → debug → evaluate), because many questions chain them.
> Foundations is assumed knowledge. If any CCDV-F topic feels rusty, read §12 of [[15 Premium Cheat Sheet]] before you start.

## Day 1: Domains
| Block | What | Time |
|---|---|---|
| 1 | [[02 Production Integration, Reliability & Knowledge Grounding]]: stop-condition branching, fallbacks, backpressure, MCP change management, retrieval by stage | 90 min |
| 2 | [[01 Advanced Agent Architecture & Orchestration]]: supervisor/worker, checkpointing, workflow ↔ agent decisions, context and memory policy | 75 min |
| 3 | [[03 Observability & Production Monitoring]] · [[04 Advanced Debugging & Incident Response]]: traces, SLIs/SLOs, cohorts, fault isolation, incident loop | 75 min |
| 4 | [[05 Evaluation Engineering & QA]]: golden sets, CI gates, judge calibration, online eval | 60 min |
| 5 | New flashcards in [[11 Flashcards]] (D2/D1/D3–D5 first) | 30 min |
| 6 | Sleep well 😴 | — |

## Day 2: Finish and simulate
| Block | What | Time |
|---|---|---|
| 1 | [[07 Runtime Guardrails & Production Security]] · [[08 Agent Fleet Operations for Software Delivery]] · [[06 Cost & Latency Optimization at Scale]] | 90 min |
| 2 | [[09 Anti-Patterns & Distractors]]: learn the wrong-answer types | 30 min |
| 3 | **Full exam** [[12 Practice Exam]], timed (120 min, no notes, ≈ 1:43 per item) | 120 min |
| 4 | Grade with [[13 Exam Answers]] and score yourself per domain; re-read the weak domain notes | 60 min |
| 5 | [[15 Premium Cheat Sheet]] (full review) + [[10 Cheat Sheet]] | 60 min |
| 6 | Flashcards: only the cards you missed | 30 min |

## Before the exam (exam day)
- Read only §2, §3 and §14 of [[15 Premium Cheat Sheet]] (or [[10 Cheat Sheet]] + the 9 heuristics in [[00 Home]]).
- **Pace:** 70 items in 120 min is ≈ 1:43 each, tighter than Foundations. Bank time on the short items.
- For each question: (1) read the evidence (traces, metrics, numbers) and name the failure class, (2) eliminate fixes aimed at a different component, (3) eliminate prompt-only, detect-only and over-engineered options, (4) pick the proportionate fix, deterministic where it must always hold.
- Keywords: *irreversible / must never* → deterministic gate · *untrusted content + tools* → remove a trifecta leg · *judge / AI reviewer* → calibrate vs humans, shadow first · *model update* → regression evals + drift monitoring + staged rollout · *outage / regression* → mitigate and roll back first · *cost spike* → per-tenant telemetry, routing, caching · *slow first token* → streaming / TTFT, not total latency · *parallel coding agents* → isolated worktrees.
- Multiple-response: select exactly the number asked.
- Flagged question: max ~2 min, then move on and come back at the end.
