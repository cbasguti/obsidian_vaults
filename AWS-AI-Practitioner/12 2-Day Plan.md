---
tags: [aif-c01, plan]
---
# 12 2-Day Plan (exam mode)
Back: [[00 Home]] · Coming from the Claude exams: [[14 Claude Certs vs AI Practitioner]]

> Strategy: **D3 Applications of FMs (28%) + D2 GenAI (24%) = 52%**, so that's where most of the time goes. D1 is mostly vocabulary (learning types, metrics, SageMaker AI features). D4 + D5 (≈ 14 items) are mostly **service recognition**, so they're cheap points if you drill [[06 AWS AI Services Map]]. You already know prompting, RAG, agents, evals and MCP from the Claude certifications, so put the time into what's **AWS-specific**: service names, the shared responsibility model, SageMaker AI, classic ML metrics and the governance services.

> [!tip] Longer runway?
> With 2–3 weeks: one domain note every two days (01 → 05), the services map twice, flashcards every day (10–15 min), then this plan for the last 48 hours. Hands-on helps: open the Bedrock console, try a playground with different temperatures, create a small Knowledge Base and a Guardrail.

## Day 0 (30 min, the evening before Day 1)
| Block | What | Time |
|---|---|---|
| 1 | [[14 Claude Certs vs AI Practitioner]]: what transfers, what's new | 15 min |
| 2 | Re-read the 10 heuristics in [[00 Home]] | 10 min |
| 3 | Skim the rapid-fire table at the end of [[08 Cheat Sheet]] | 5 min |

## Day 1: Domains
| Block | What | Time |
|---|---|---|
| 1 | [[03 Applications of Foundation Models]]: model selection, inference parameters, RAG + Knowledge Bases, vector stores, customization ladder, agents, prompting, fine-tuning, evaluation | 100 min |
| 2 | [[02 Fundamentals of Generative AI]]: tokens, embeddings, transformers/diffusion, FM lifecycle, pricing, agentic AI + MCP, Bedrock / JumpStart / AgentCore / Strands / Kiro / Quick | 75 min |
| 3 | [[01 Fundamentals of AI & ML]]: AI vs ML vs DL vs GenAI, learning types, data types, inference types, use cases, ML lifecycle, SageMaker AI, metrics | 75 min |
| 4 | [[06 AWS AI Services Map]]: run through every row; cover the right-hand column and test yourself | 45 min |
| 5 | [[04 Guidelines for Responsible AI]] + [[05 Security, Compliance & Governance]] | 75 min |
| 6 | New flashcards in [[09 Flashcards]] (services + D3 first) | 30 min |
| 7 | Sleep well 😴 | — |

## Day 2: Traps and simulation
| Block | What | Time |
|---|---|---|
| 1 | [[07 Anti-Patterns & Distractors]]: learn the 10 wrong-answer families | 30 min |
| 2 | **Full exam** [[10 Practice Exam]], timed (90 min, no notes, ≈ 1:23 per item) | 90 min |
| 3 | Grade with [[11 Exam Answers]] and score yourself per domain; re-read the notes for any domain under 75% | 60 min |
| 4 | [[13 Premium Cheat Sheet]] (full review) + [[08 Cheat Sheet]] | 60 min |
| 5 | Flashcards: only the cards you missed | 30 min |
| 6 | Re-do the practice questions you got wrong, without looking at the answer first | 30 min |

## Before the exam (exam day)
- Read only the exam facts, the services tables and the "last 20 traps" in [[13 Premium Cheat Sheet]] (or [[08 Cheat Sheet]] + the 10 heuristics in [[00 Home]]).
- Allow ≈ 110 min of seat time (check-in + 90 min). Valid government photo ID with the exact registration name. For OnVUE: clear desk, a single monitor, webcam, run the system test beforehand.
- For each item: (1) read the question line first (what is it asking for: a service, a technique, a metric?), (2) underline the decisive keyword and the qualifier (*least effort*, *most cost-effective*, *most secure*), (3) eliminate the look-alike services and the over-engineered options, (4) pick the most managed, cheapest option that fully meets the need.
- Keywords: *scanned forms* → Textract · *speech to text* → Transcribe · *PII in S3* → Macie · *who did it* → CloudTrail · *config compliance over time* → Config · *compliance reports* → Artifact · *latest internal documents* → RAG / Knowledge Bases · *brand tone* → fine-tuning · *lots of unlabeled domain text* → continued pre-training · *smaller, cheaper model* → distillation · *consistent answers* → lower temperature · *block topics / redact PII in responses* → Guardrails · *bias in training data* → Clarify + balanced data · *why did the model decide* → explainability (SHAP/Clarify) · *private connectivity* → PrivateLink · *connect agents to tools* → MCP.
- Multiple response: select exactly the number asked. No partial credit.
- No penalty for guessing: answer everything. Flag hard items, keep ~10 min at the end to review flags. 15 items are unscored, but you can't tell which ones.
