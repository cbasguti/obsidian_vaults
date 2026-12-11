---
tags: [aif-c01, comparison]
---
# 14 Claude Certs vs AWS AI Practitioner
Back: [[00 Home]] · Full review: [[13 Premium Cheat Sheet]] · Traps: [[07 Anti-Patterns & Distractors]]

> [!tip] Why this note exists
> You've already passed CCDV-F and CCDV-P and are studying the Architect track, so a lot of AIF-C01's GenAI content is familiar: prompting, RAG, agents, MCP, evals, prompt injection, guardrails. But AIF-C01 asks at a **different altitude** and in **AWS vocabulary**. The Claude exams ask *how to build and diagnose* a Claude system. AIF-C01 asks *which AWS service, concept or technique fits a business need*, plus classic ML, which the Claude exams barely touch. This note shows what to reuse, what to recalibrate and what's new.

---

## 1. At a glance
| | **Claude certifications** (CCDV / CCAR) | **AIF-C01**: AWS AI Practitioner |
|---|---|---|
| Level | Developer / Architect, Foundations & Professional | **Foundational** (no building required) |
| Items | 60–70 scenario items | **65** (50 scored + 15 unscored) |
| Time | 120 min | **90 min** (≈ 1:23 per item) |
| Pass | Scaled 720 | **Scaled 700** (compensatory) |
| Price | $125–$175 | **$100** |
| Validity | 12 months, free renewal assessment | **3 years**, recertify by exam or higher cert |
| Item style | Long scenarios, artifacts, "root cause / best fix / binding constraint" | Short business stems, "which service / technique / metric?" |
| Vendor scope | Claude (API, Agent SDK, Claude Code, MCP, Bedrock/Vertex/Foundry as surfaces) | AWS-wide: Bedrock (many FM providers), SageMaker AI, pre-trained AI services, security/governance services |
| Classic ML | Almost none | **20% domain**: learning types, regression/classification/clustering, metrics, MLOps |

---

## 2. What transfers directly (light review only)
| Claude-cert concept | AIF-C01 equivalent | Watch out for |
|---|---|---|
| Prompt techniques: few-shot, CoT, XML structure, role | 3.2 prompt engineering: zero/single/few-shot, CoT, templates, **negative prompts** | AWS says "single-shot" and "negative prompts"; no Claude-specific tags |
| RAG, chunking, embeddings, hybrid search | 2.1 + 3.1 RAG, **Bedrock Knowledge Bases**, vector stores | Know the **AWS vector store names** (OpenSearch, Aurora/RDS PostgreSQL pgvector, Neptune) |
| Agent loop, tools, subagents, orchestration | 2.1 agentic concepts, 3.1 agents | AWS services: **Bedrock Agents**, **AgentCore**, **Strands Agents** |
| MCP | 2.1 "MCP and its role in connecting agents to external systems" | Asked at concept level only |
| Context engineering, token budgets, prompt caching | 2.1 context engineering, 3.1 prompt caching, token pricing | Pricing lens: on-demand vs batch vs **Provisioned Throughput** |
| Evals, LLM-as-judge, judge bias, human calibration | 3.4 evaluation, **Bedrock Model Evaluation**, LLM-as-a-judge | Plus the reference metrics **ROUGE / BLEU / BERTScore** |
| Prompt injection, untrusted content is data | 3.2 risks + 5.1 security | AWS taxonomy: exposure, **poisoning**, hijacking, jailbreaking |
| Guardrails outside the model, deterministic controls | **Bedrock Guardrails**, IAM, KMS, PrivateLink | Same principle: prefer controls over prompt instructions |
| Model tier selection (cost/latency/quality) | 3.1 FM selection criteria | Many providers on Bedrock (Anthropic, Amazon Nova, Meta, Mistral, Cohere, AI21, Stability AI…) |
| Business value, ROI | 1.3 business metrics, 2.2 GenAI value, 3.4 business alignment | Same reasoning, simpler stems |

> [!warning] Recalibrate your depth
> Claude Professional exams reward the nuanced, constraint-driven answer. AIF-C01 usually rewards the **textbook, most managed** answer. Don't over-read a short stem. If it says "least effort", the managed AWS service wins even if you could imagine a cleverer architecture.

---

## 3. What's new for you (spend your time here)
| Topic | Where | Why it's new |
|---|---|---|
| **Classic ML**: supervised/unsupervised/RL, regression vs classification vs clustering, data types | [[01 Fundamentals of AI & ML]] | Not covered by the Claude exams |
| **ML metrics**: confusion matrix, precision/recall/F1, AUC, RMSE/MAE/R², bias vs variance | [[01 Fundamentals of AI & ML]], [[04 Guidelines for Responsible AI]] | Classic ML evaluation |
| **ML lifecycle + SageMaker AI**: Ground Truth, Data Wrangler, Feature Store, Canvas, JumpStart, Pipelines, Model Registry, Model Monitor, Clarify, Model Cards | [[01 Fundamentals of AI & ML]] | AWS-specific tooling |
| **Inference types**: real-time, serverless, asynchronous, batch | [[01 Fundamentals of AI & ML]] | SageMaker AI deployment vocabulary |
| **Pre-trained AI services**: Comprehend, Textract, Rekognition, Transcribe, Polly, Translate, Lex, Personalize | [[06 AWS AI Services Map]] | Pure service recognition: easy points once drilled |
| **FM customization in AWS terms**: fine-tuning vs continued pre-training vs distillation, custom models + Provisioned Throughput | [[03 Applications of Foundation Models]] | Claude exams don't cover training/fine-tuning |
| **RLHF, transfer learning, instruction tuning** | [[03 Applications of Foundation Models]] | Training concepts |
| **AWS responsible AI**: Clarify, A2I, AI Service Cards, Model Cards, sustainability | [[04 Guidelines for Responsible AI]] | AWS tools and dimensions |
| **Governance services**: CloudTrail, CloudWatch, Config, Inspector, Artifact, Trusted Advisor, Macie, KMS, Secrets Manager, PrivateLink | [[05 Security, Compliance & Governance]] | AWS security/governance vocabulary |
| **Shared responsibility model** and **GenAI Security Scoping Matrix** | [[05 Security, Compliance & Governance]] | AWS frameworks |
| **New AWS products**: AgentCore (Identity, Policy), Strands Agents, Kiro, Amazon Quick, Nova, AWS Transform | [[02 Fundamentals of Generative AI]], [[06 AWS AI Services Map]] | Added in guide v1.x (2026) |

---

## 4. Claude on AWS: where the two worlds meet
- **Claude models are available in Amazon Bedrock**, which is one of the four deployment surfaces you studied for CCAR-P. On AIF-C01 Claude is just one of several FM providers. Don't assume the exam favours a particular provider.
- The CCAR-P idea that a cloud surface "keeps data in your cloud boundary but features can lag the first-party API" maps to AIF-C01 heuristic 9: on Bedrock, prompts and outputs aren't used to train base models, traffic can stay private with PrivateLink, and you pick the Region.
- **Bedrock Guardrails** plays the role that deterministic, outside-the-model controls play in the Claude exams. **Bedrock Knowledge Bases** is a managed RAG pipeline. **Bedrock Agents / AgentCore** are the managed agent runtimes (compare CCAR-P's Managed Agents vs self-hosted Agent SDK trade-off).

---

## 5. Study priorities (given your background)
1. 🔴 **Services map + governance services** ([[06 AWS AI Services Map]], [[05 Security, Compliance & Governance]]). This is the biggest gap and the cheapest points.
2. 🔴 **Classic ML + metrics + SageMaker AI** ([[01 Fundamentals of AI & ML]]).
3. 🟠 **Customization and training** (fine-tuning, continued pre-training, distillation, RLHF) and **reference metrics** ([[03 Applications of Foundation Models]]).
4. 🟢 Prompting, RAG, agents, MCP, evals: skim for the AWS names only.
