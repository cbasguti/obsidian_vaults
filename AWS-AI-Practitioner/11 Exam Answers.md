---
tags: [aif-c01, exam]
---
# 11 Exam Answers
Back: [[00 Home]] · Exam: [[10 Practice Exam]] · Traps: [[07 Anti-Patterns & Distractors]]

## Quick key
| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C | A | D | B | A,D | C | B | D | A | C | B,E | D | A |

| 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B | D | C | A | B | C,D | A | D | C | B | A,E | D | B |

| 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C | A | D | C | A | B | B,D | D | A | C | B | D | A,C,E |

| 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | 52 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B | C | A | D | B | C,E | A | C | D | B | A | C | B,D |

| 53 | 54 | 55 | 56 | 57 | 58 | 59 | 60 | 61 | 62 | 63 | 64 | 65 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D | A | B | C | A | D | B | A,B,D | C | D | B | C,E | A |

A multiple-response item counts as correct only if you picked exactly all the right letters. Multiple-response items: **5, 11, 19, 24, 33, 45, 52, 64** (Choose 2) and **39, 60** (Choose 3).

## Your score by domain
The real score report shows a per-section classification, which doesn't affect pass/fail (scoring is compensatory). Score yourself the same way:

| Domain | Weight | Questions | Count | Correct | % |
|---|---|---|---|---|---|
| D1 Fundamentals of AI and ML | 20% | 1–13 | 13 | | |
| D2 Fundamentals of Generative AI | 24% | 14–29 | 16 | | |
| D3 Applications of Foundation Models | 28% | 30–47 | 18 | | |
| D4 Guidelines for Responsible AI | 14% | 48–56 | 9 | | |
| D5 Security, Compliance, and Governance for AI Solutions | 14% | 57–65 | 9 | | |
| **Total** | 100% | 1–65 | 65 | | |

---

## Domain 1 — Fundamentals of AI and ML
Review: [[01 Fundamentals of AI & ML]] · Services: [[06 AWS AI Services Map]]

**1. C — Asynchronous inference** *(1.1)*
- ✅ Large payloads (up to 1 GB), long processing (up to 1 h), an internal queue, the result is collected later, and the endpoint can scale to zero.
- ❌ A: an always-on endpoint built for low-latency responses, paid for while idle. ❌ B: batch transform processes a whole dataset offline, not individual uploads as they arrive. ❌ D: serverless inference has small payload limits (a few MB) and a short timeout, so it can't handle 800 MB videos that take 12 minutes.

**2. A — AI ⊃ ML ⊃ DL; GenAI and agentic AI build on deep-learning FMs** *(1.1)*
- ❌ B: GenAI is ML (deep learning), and agentic AI uses models. ❌ C: inverts the hierarchy. ❌ D: GenAI isn't a subset of agentic AI, and reinforcement learning doesn't need labels.

**3. D — Reinforcement learning** *(1.1)*
- ✅ An agent, an environment, actions and rewards or penalties.
- ❌ A: needs labeled correct answers. ❌ B: finds structure in data, with no reward. ❌ C: reuses a model trained on one task for another task, which isn't what's described.

**4. B — Classification** *(1.2)*
- ✅ Labeled data and a categorical target (5 classes) = supervised multi-class classification. The emails are unstructured text data.
- ❌ A: predicts a continuous number. ❌ C: unsupervised grouping, used when there are no labels. ❌ D: reduces the number of features, not a prediction task.

**5. A, D — Fixed exact rule; negative cost-benefit** *(1.2)*
- ✅ A: when "a specific outcome is needed instead of a prediction", use deterministic code. ✅ D: the cost-benefit analysis fails at low volume.
- ❌ B, C, E: high volume, patterns in data, an acceptable probabilistic output, so these are classic ML wins.

**6. C — Transcribe → Comprehend** *(1.2)*
- ❌ A: Polly is text-to-speech (the opposite direction). ❌ B: Translate converts languages and doesn't detect sentiment. ❌ D: Lex builds chatbots, and Rekognition is for images and video.

**7. B — Traditional ML with feature-level explanations** *(1.2)*
- ✅ Regulatory explainability, tabular data and reproducibility → traditional ML (e.g. XGBoost), with SageMaker Clarify feature attributions.
- ❌ A: an LLM's written rationale isn't a faithful explanation of how the decision was made. ❌ C: the wrong modality. ❌ D: a generic FM at temperature 1.0 is nondeterministic and hard to explain.

**8. D — Amazon Textract** *(1.2)*
- ❌ A: Rekognition detects objects, faces and labels in images. It can detect some text in images, but it doesn't parse forms or tables. ❌ B: Comprehend works on text that has already been extracted. ❌ C: Transcribe converts audio.

**9. A — Managed API service (Amazon Bedrock)** *(1.3)*
- ❌ B: self-hosted, so the startup runs the GPUs. ❌ C: training an FM from scratch costs months and millions. ❌ D: a JumpStart endpoint is a model you host and pay for per instance-hour.

**10. C — Monitor for drift and retrain** *(1.3)*
- ✅ Model monitoring and re-training are core MLOps concepts in the guide.
- ❌ A, D: address latency and availability, not accuracy. ❌ B: temperature is a GenAI sampling parameter that a churn classifier doesn't have.

**11. B, E — DataBrew for preparation; Model Monitor for monitoring** *(1.3)*
- ❌ A: Personalize builds recommendation systems (labeling uses SageMaker Ground Truth). ❌ C: Inspector is a vulnerability scanner. ❌ D: Trusted Advisor gives account-level cost, security and performance checks, not model monitoring.

**12. D — Recall** *(1.3)*
- ✅ Recall penalizes false negatives (missed disease).
- ❌ A: accuracy can look high on imbalanced data while the model misses most positives. ❌ B: precision penalizes false positives. ❌ C: RMSE is for regression.

**13. A — Cost per resolved conversation vs. the human baseline** *(1.3)*
- ✅ A business metric that feeds ROI.
- ❌ B, C: model or technical metrics. ❌ D: a model property, not an outcome.

## Domain 2 — Fundamentals of Generative AI
Review: [[02 Fundamentals of Generative AI]] · Services: [[06 AWS AI Services Map]]

**14. B — Embeddings** *(2.1)*
- ❌ A: tokens are sub-word units and carry no meaning on their own. ❌ C: temperature controls randomness in generation. ❌ D: negative prompts tell a generator what to avoid, not how to match by meaning.

**15. D — Diffusion model** *(2.1)*
- ❌ A: transformers generate token sequences (text, code). ❌ B: an older sequence architecture. ❌ C: predicts a number, with no generation at all.

**16. C — Fewer input and output tokens** *(2.1)*
- ✅ Token-based pricing: cost ≈ (input tokens × input price) + (output tokens × output price).
- ❌ A, D: sampling parameters don't change the price per token. ❌ B: larger models usually cost *more* per token.

**17. A — Fit embedding limits and retrieve precise passages** *(2.1)*
- ❌ B: chunking isn't encryption (KMS still applies). ❌ C: chunks are embedded, and RAG depends on those embeddings. ❌ D: RAG doesn't retrain the model.

**18. B — Context engineering** *(2.1)*
- ❌ A: training-time fix for a runtime context problem, and expensive. ❌ C: adds randomness. ❌ D: more tokens means more cost and latency, and the instructions are still buried in noise.

**19. C, D — Open standard; reusable servers** *(2.1)*
- ❌ A: describes chain-of-thought. ❌ B: Knowledge Bases use vector stores such as OpenSearch Serverless or Aurora. ❌ E: agents still need authentication and authorization (e.g. AgentCore Identity, IAM).

**20. A — Supervisor / orchestrator–worker pattern** *(2.1)*
- ❌ B: no tools, so it can't book or refund, and one huge prompt is hard to manage. ❌ C: pushes the routing onto users and still has no tools. ❌ D: RAG retrieves; agents act.

**21. D — Feedback** *(2.1)*
- ❌ A: initial training on huge unlabeled corpora. ❌ B: choosing training data at the start. ❌ C: making the model available, which happens before production feedback exists.

**22. C — Hallucination** *(2.2)*
- ❌ A: systematic unfairness. ❌ B: poor generalization from memorized training data. ❌ D: production data shifting away from the training data.

**23. B — Probabilistic sampling = nondeterminism** *(2.2)*
- ❌ A: inference doesn't update the weights. ❌ C: an overflow is truncated or rejected, not scrambled at random. ❌ D: Guardrails blocks or masks content deterministically by policy.

**24. A, E — Latency and model size; multilingual support** *(2.2)*
- ❌ B: "bigger is always better" is a classic distractor (cost, latency). ❌ C: the architecture isn't a selection criterion here. ❌ D: an irrelevant benchmark, the wrong task and the wrong language.

**25. D — Conversion rate (A/B comparison)** *(2.2)*
- ❌ A, B, C: technical metrics that don't prove business value.

**26. B — Adaptability and conversational ability** *(2.2)*
- ❌ A: GenAI is nondeterministic. ❌ C: human oversight is still needed. ❌ D: per-request token costs can be higher than a rules engine.

**27. C — Amazon Quick** *(2.3)*
- ❌ A: builder platform for ML. ❌ B: infrastructure for deploying and operating agents (developers). ❌ D: IDE for developers.

**28. A — Provisioned Throughput** *(2.3)*
- ❌ B: no capacity guarantee, so heavy steady traffic can be throttled. ❌ C: asynchronous only, not real time. ❌ D: a bigger model doesn't buy capacity, and it costs more.

**29. D — Kiro** *(2.3)*
- ❌ A: Lex builds chatbots. ❌ B: JumpStart is a hub of models and solutions for SageMaker AI. ❌ C: AWS Transform is agentic migration and modernization of legacy code, not a general IDE.

## Domain 3 — Applications of Foundation Models
Review: [[03 Applications of Foundation Models]]

**30. C — Lower temperature** *(3.1)*
- ❌ A: higher temperature = more random, not "more confident". ❌ B: length doesn't affect consistency. ❌ D: higher top-k = more candidate tokens, more variety.

**31. A — Bedrock Knowledge Bases (RAG)** *(3.1)*
- ❌ B, C: costly retraining that still goes stale between runs. ❌ D: huge token cost per request, and quality drops in very long contexts.

**32. B — RDS for PostgreSQL + pgvector** *(3.1)*
- ❌ A: DynamoDB isn't one of the guide's vector-store examples, and a sort key doesn't do similarity search. ❌ C: Redshift is a data warehouse with batch loads, not a low-latency vector search. ❌ D: Glue Data Catalog stores metadata, not vectors.

**33. B, D — In-context learning and RAG** *(3.1)*
- ✅ Cost ladder: prompting/ICL < RAG < fine-tuning < continued pre-training < pre-training from scratch.
- ❌ A, C, E: all produce new weights through training.

**34. D — Model distillation** *(3.1)*
- ❌ A: makes the big model bigger in knowledge but no cheaper. ❌ B: temperature doesn't add capability. ❌ C: still pays for the big model on every call.

**35. A — Strands Agents + Amazon Bedrock AgentCore** *(3.1)*
- ❌ B: Lex builds bots and Polly does text-to-speech. Neither is an agent runtime. ❌ C: JumpStart doesn't build agents, and self-managed EC2 isn't "managed, serverless". ❌ D: retrieval only, with no planning or tool use.

**36. C — Prompt caching** *(3.1)*
- ❌ A: expensive, and fine-tuning doesn't make the model memorize a document reliably. ❌ B: more output tokens means more cost and latency. ❌ D: batch is asynchronous and doesn't fit an interactive app.

**37. B — Few-shot** *(3.2)*
- ❌ A: zero examples. ❌ C: asks for step-by-step reasoning. ❌ D: tells the model what *not* to produce.

**38. D — Chain-of-thought** *(3.2)*
- ❌ A: an off-domain example can mislead the model. ❌ B: cuts off the reasoning. ❌ C: listing past wrong answers doesn't teach the method.

**39. A, C, E — Specific, contextual, iterated and versioned** *(3.2)*
- ❌ B: vagueness lowers quality. ❌ D: prompts can be jailbroken; enforce safety with Bedrock Guardrails.

**40. B — Prompt injection / hijacking (exposure)** *(3.2)*
- ❌ A: poisoning corrupts training or reference data in advance. ❌ C: a statistical change over time. ❌ D: invented content, not an attack.

**41. C — Amazon Bedrock Prompt Management** *(3.2)*
- ❌ A: no versioning or variants, and every change needs a redeploy. ❌ B: versions *models*. ❌ D: tracks AWS resource configuration, not prompts.

**42. A — Continued pre-training** *(3.3)*
- ❌ B: a glossary doesn't build deep domain understanding. ❌ C: from scratch is the most expensive option and unnecessary. ❌ D: needs labeled pairs the publisher doesn't have.

**43. D — Instruction fine-tuning** *(3.3)*
- ❌ A: unlabeled public text doesn't teach the target format. ❌ B: RAG adds knowledge, not a consistent style. ❌ C: adds randomness.

**44. B — RLHF** *(3.3)*
- ❌ A: reusing knowledge across tasks. ❌ C: unsupervised grouping. ❌ D: teacher → student compression.

**45. C, E — Bedrock Model Evaluation (automatic) + LLM-as-a-judge** *(3.4)*
- ❌ A: size doesn't predict task fit. ❌ B: BLEU is designed for translation, and ROUGE is the summarization metric. ❌ D: the provider's training loss isn't measured on your task.

**46. A — Evaluate retrieval and generation separately** *(3.4)*
- ❌ B: the wrong metric and the wrong task. ❌ C: speed isn't accuracy. ❌ D: more chunks adds noise and cost, and it ships an unmeasured change.

**47. C — Task completion rate + cost per interaction** *(3.4)*
- ❌ A: text similarity, not an outcome. ❌ B: a generic benchmark. ❌ D: a configuration detail.

## Domain 4 — Guidelines for Responsible AI
Review: [[04 Guidelines for Responsible AI]]

**48. D — Amazon Bedrock Guardrails** *(4.1)*
- ❌ A: Macie discovers PII stored in S3, not in model responses. ❌ B: high effort, and it doesn't block or mask responses in-line. ❌ C: logs API activity (detective, not preventive).

**49. B — Overfitting** *(4.1)*
- ❌ A: underfitting = poor results on training *and* test data. ❌ C: a GenAI concept, not a train/test gap. ❌ D: drift happens after deployment over time; here the gap exists immediately.

**50. A — SageMaker Clarify + subgroup analysis** *(4.1)*
- ❌ B: software vulnerabilities, not fairness. ❌ C: size doesn't remove bias that's in the data. ❌ D: unrelated (prompt versioning).

**51. C — IP infringement claim** *(4.1)*
- ❌ A: about where data is stored. ❌ B, D: model quality issues, not legal risks.

**52. B, D — Diverse, representative, balanced data; audited labels** *(4.1)*
- ❌ A: historical decisions can encode bias. ❌ C: uncurated data amplifies bias and quality problems. ❌ E: a single location is unrepresentative.

**53. D — Right-sized, efficient model** *(4.1)*
- ❌ A: larger isn't inherently safer and costs more energy. ❌ B: training from scratch is the least sustainable option. ❌ C: ignores efficiency.

**54. A — SageMaker Model Cards** *(4.2)*
- ❌ B: operational metrics. ❌ C: AWS's own compliance reports, not your model documentation. ❌ D: drift monitoring.

**55. B — Interpretable model** *(4.2)*
- ✅ Transparent models (decision trees, linear models) can be inspected directly. Black-box models need post-hoc explanation, which may not satisfy the regulator.
- ❌ A: breaks the regulatory requirement. ❌ C: a confidence score isn't an explanation. ❌ D: even less interpretable.

**56. C — Explain the recommendation + feedback mechanism** *(4.2)*
- ❌ A: opacity reduces trust. ❌ B: quantity isn't transparency. ❌ D: undisclosed changes undermine transparency.

## Domain 5 — Security, Compliance, and Governance for AI Solutions
Review: [[05 Security, Compliance & Governance]]

**57. A — AWS PrivateLink** *(5.1)*
- ❌ B: CloudFront is a CDN for content delivery. ❌ C, D: both send traffic to the public endpoint over the internet.

**58. D — Amazon Macie** *(5.1)*
- ❌ A: vulnerability scanning (EC2, ECR, Lambda). ❌ B: resource configuration compliance. ❌ C: account best-practice recommendations.

**59. B — IAM and data protection** *(5.1)*
- ❌ A, C, D: AWS's (or the provider's) side, "security *of* the cloud".

**60. A, B, D — RAG grounding, the Guardrails contextual grounding check, output validation + human review** *(5.1)*
- ❌ C: a higher temperature makes hallucinations *more* likely. ❌ E: longer answers can add more unsupported content.

**61. C — AgentCore Identity + Policy in AgentCore** *(5.1)*
- ❌ A: secrets in prompts can leak through prompt injection. ❌ B: violates least privilege. ❌ D: Guardrails filters content but doesn't authorize or restrict tool calls.

**62. D — AWS CloudTrail** *(5.2)*
- ❌ A: tracks resource configuration changes and compliance rules. ❌ B: best-practice checks. ❌ C: vulnerability scanning.

**63. B — AWS Artifact** *(5.2)*
- ❌ A: PII discovery. ❌ C: evaluates your resources against rules. ❌ D: documents your models, not AWS's compliance.

**64. C, E — Region restriction + lifecycle retention** *(5.2)*
- ❌ A: violates the retention policy. ❌ B: breaks the audit-trail requirements. ❌ D: violates residency.

**65. A — Generative AI Security Scoping Matrix** *(5.2)*
- ❌ B: reviews workloads against Well-Architected best practices, but doesn't classify GenAI use cases into scopes. ❌ C: account best-practice checks. ❌ D: vulnerability scanning.

---

## Score interpretation
| Score | What it means | Next step |
|---|---|---|
| **≥ 55/65 (85%+)** | Comfortably above the cut | Book the exam. Skim [[13 Premium Cheat Sheet]] the day before. |
| **49–54 (75–84%)** | Likely pass | Fix your weakest domain from the table above, run [[09 Flashcards]], then retake only the questions you missed. |
| **42–48 (65–74%)** | Borderline | Re-read the domain notes where you scored < 70%, plus [[06 AWS AI Services Map]] and [[07 Anti-Patterns & Distractors]]. Follow [[12 2-Day Plan]]. |
| **< 42 (< 65%)** | Not ready yet | Work through notes 01–05 in order, then retake this exam after a few days. |

> [!tip] Patterns to look for in your mistakes
> - Missed **service-mapping** items (6, 8, 27, 29, 48, 54, 57, 58, 62, 63)? → drill [[06 AWS AI Services Map]]. They're the cheapest points on the exam.
> - Missed **customization** items (31, 33, 34, 42, 43)? → re-learn the cost ladder: prompt → RAG → fine-tune → continued pre-training → from scratch.
> - Missed **metric** items (12, 13, 25, 45, 47)? → separate model metrics (recall, ROUGE, BLEU, BERTScore) from business metrics (ROI, conversion, task completion).
> - Missed the **v1.2 additions** (18, 19, 20, 35, 36, 41, 61, 65)? → older study material doesn't cover agentic AI, MCP, AgentCore, prompt caching, Prompt Management or the Scoping Matrix.
