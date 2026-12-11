---
tags: [aif-c01, moc]
---
# AIF-C01: AWS Certified AI Practitioner

> ✅ **Scope:** this vault covers the **AWS Certified AI Practitioner (AIF-C01)** exam and follows the official **exam guide v1.2 (revision of 29 October 2026)**. Notes 01–05 follow the 5 exam domains and their **16 task statements**, numbered 1.1–5.2 as in the guide. Note 06 maps every in-scope AWS AI service to the use case that triggers it. Note 07 covers the traps. Notes 08–13 are for review, practice and planning, and note 14 links this exam to the Claude certification vaults.
> This is a **Foundational** exam: it asks *which concept, which service, which technique fits this business situation?* It does not ask you to code, tune hyperparameters or do the maths (see "Out of scope" below).

## Exam facts (AIF-C01)
- **65 items**: 50 scored + 15 unscored. Unscored items aren't identified, so give every item your full effort.
- **Two item types** in guide v1.2: **multiple choice** (1 correct answer, 3 distractors) and **multiple response** (2 or more correct answers out of 5 or more options; the item says how many to pick). There's no partial credit on multiple response.
- Unanswered = wrong, and **there's no penalty for guessing**: never leave a blank.
- **90 min** (≈ 1 min 23 s per item). Non-native English speakers can request the **ESL +30 min** accommodation *before* booking.
- **Pass = scaled 700** on a 100–1,000 scale. Scoring is **compensatory**: you pass on the total, not domain by domain. The score report can show a per-section classification ("meets / needs improvement").
- **$100 USD** · Pearson VUE online (OnVUE) or a test centre · no prerequisites
- Valid **3 years**. Recertify by passing the current version again or by earning a higher AWS certification (e.g. ML Engineer – Associate). Passing gives you a **50% discount voucher** for your next AWS exam.
- Retake after a fail: wait **14 days**. Every attempt is paid.
- Typical candidate: **up to 6 months of exposure** to AI/ML on AWS. They **use** AI/ML solutions but don't necessarily **build** them. Assumed AWS knowledge: EC2, S3, Lambda, Bedrock, SageMaker AI, the **shared responsibility model**, **IAM** and **pricing models**.

> [!info] Guide revisions (v1.0 → v1.2, 2026)
> AWS published v1.0 on 26 Mar 2026, v1.1 on 30 Apr 2026 and v1.2 on 29 Oct 2026. The domains and weights stayed the same as the 2024 launch guide. What's new compared with older study material: **agentic AI** (agents, MCP, multi-agent patterns, memory, tool use), **context engineering**, **prompt caching**, **Amazon Bedrock AgentCore** (incl. AgentCore Identity and Policy), **Strands Agents**, **Kiro**, **Amazon Quick**, **Amazon Nova**, **AWS Transform**, **Bedrock Prompt Management**, **LLM-as-a-judge**, **model distillation**, the **Generative AI Security Scoping Matrix**, and evaluating **RAG / agents / workflows**. Practice material from 2024–2025 misses these topics. Duration and price aren't in the guide itself; check the official certification page before booking.

## AIF-C01 domains (by weight)
| # | Domain | Weight | ≈ Scored items | Note |
|---|---|---|---|---|
| D3 | Applications of Foundation Models | **28%** | 14 | [[03 Applications of Foundation Models]] |
| D2 | Fundamentals of Generative AI | **24%** | 12 | [[02 Fundamentals of Generative AI]] |
| D1 | Fundamentals of AI and ML | **20%** | 10 | [[01 Fundamentals of AI & ML]] |
| D4 | Guidelines for Responsible AI | 14% | 7 | [[04 Guidelines for Responsible AI]] |
| D5 | Security, Compliance, and Governance for AI Solutions | 14% | 7 | [[05 Security, Compliance & Governance]] |

> D3 + D2 = **52%** of the exam: GenAI on AWS (Bedrock, RAG, prompting, customization, evaluation) is the core of the exam. D4 + D5 are only ≈ 14 items together, but they're **cheap points** because the questions mostly turn on knowing which service does what (Guardrails vs Macie vs Config vs CloudTrail vs Artifact).

## The 16 task statements at a glance
| Domain | Task statements |
|---|---|
| D1 | 1.1 Basic AI concepts & terminology · 1.2 Practical AI use cases · 1.3 AI/ML development lifecycle |
| D2 | 2.1 Basic GenAI concepts · 2.2 GenAI capabilities & limitations · 2.3 AWS infrastructure & technologies for GenAI |
| D3 | 3.1 Design considerations for FM applications · 3.2 Prompt engineering techniques · 3.3 Training & fine-tuning FMs · 3.4 Evaluating FM performance |
| D4 | 4.1 Developing responsible AI systems · 4.2 Transparent & explainable models |
| D5 | 5.1 Securing AI systems · 5.2 Governance & compliance |

## Out of scope (the guide says so explicitly)
Coding models or algorithms · data or feature engineering · hyperparameter tuning · building ML pipelines or infrastructure · maths/statistics on models · *implementing* security, compliance or governance frameworks. → If an option needs hands-on implementation detail, it's probably too deep for this exam. You still need to **recognize** these concepts.

## Notes
- [[13 Premium Cheat Sheet]] ⭐: **full AIF-C01 review** for the day before the exam
- [[06 AWS AI Services Map]] ⭐: every in-scope service, with "if the stem says X → pick Y"
- Domain notes:
  - [[01 Fundamentals of AI & ML]] · [[02 Fundamentals of Generative AI]] · [[03 Applications of Foundation Models]]
  - [[04 Guidelines for Responsible AI]] · [[05 Security, Compliance & Governance]]
- [[07 Anti-Patterns & Distractors]] ⭐: the recurring wrong answers and how to eliminate them
- [[08 Cheat Sheet]]: traps and facts, rapid-fire
- [[09 Flashcards]]: Q::A cards (Spaced Repetition plugin)
- [[10 Practice Exam]] · [[11 Exam Answers]]: 65-question mock exam with the guide's domain split
- [[12 2-Day Plan]]: intensive study plan
- [[14 Claude Certs vs AI Practitioner]]: what you already know from the Claude vaults and what's AWS-specific

## Exam-day heuristics (AI Practitioner)
1. **Find the keyword that names the service.** "Extract text and tables from scanned forms" → Textract. "Detect PII in S3" → Macie. "Who called the API" → CloudTrail. "Compliance reports (SOC, ISO)" → Artifact. Most D1/D5 items come down to this mapping ([[06 AWS AI Services Map]]).
2. **Managed and least effort wins.** At this level, the right answer is usually the most managed service that meets the need: a pre-trained AI service beats a custom SageMaker model, and Bedrock beats self-hosting an FM, unless the stem requires control or customization.
3. **Customization ladder, cheapest first:** prompt engineering → RAG → fine-tuning → continued pre-training → training from scratch. Pick the lowest rung that meets the need. *Fresh or private facts* → RAG. *Style, tone, format or a specialist task* → fine-tuning. *Lots of unlabeled domain text* → continued pre-training.
4. **Labeled vs unlabeled data decides the learning type.** Labels → supervised (classification for categories, regression for numbers). No labels → unsupervised (clustering, anomaly detection). Reward from an environment → reinforcement learning. Human preference rankings → RLHF.
5. **Read the metric to the business cost.** Missing a positive is expensive (fraud, disease) → **recall**. A false alarm is expensive (spam filter blocking real mail) → **precision**. Balance on imbalanced data → **F1**. Summaries → **ROUGE**. Translation → **BLEU**. Semantic similarity → **BERTScore**.
6. **Temperature and the other inference parameters control randomness, not knowledge.** Lower temperature = more deterministic. No parameter fixes missing facts: that needs RAG.
7. **Guardrails filter; they don't train.** Bedrock Guardrails blocks topics, filters harmful content, redacts PII and runs contextual grounding checks at inference time. Bias in training data is fixed with data (balanced, representative datasets) and measured with **SageMaker Clarify**.
8. **Shared responsibility.** AWS secures the cloud (infrastructure, the managed service). You secure what you put in it: data, IAM permissions, prompts, encryption choices and how you use the outputs.
9. **Your data stays yours in Bedrock.** Prompts and outputs aren't used to train the base models or shared with model providers. Fine-tuning creates a **private copy**. PrivateLink keeps the traffic off the internet.
10. **Agents act, RAG retrieves.** "Answer from documents" → Knowledge Bases (RAG). "Take multi-step actions and call APIs/tools" → Bedrock Agents / AgentCore. "Standard way to connect agents to tools and data" → **MCP**.

> [!warning] Exam vs. current product
> AWS renames and repackages services often (e.g. *Amazon SageMaker* is now **Amazon SageMaker AI**; older material centres on *Amazon Q Business*, *Amazon Q Developer* and *QuickSight*, while guide v1.2 lists **Amazon Quick** and **Kiro** instead). The exam uses the names in guide v1.2. The notes flag older names with "⚠️ Name note" so you'll recognize them in older practice material, but on the exam, answer by the guide.
