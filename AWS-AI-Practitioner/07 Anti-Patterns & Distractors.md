---
tags: [aif-c01, traps]
---
# 07 Anti-Patterns & Distractors
Back: [[00 Home]] · Services: [[06 AWS AI Services Map]] · Review: [[08 Cheat Sheet]] · Practice: [[10 Practice Exam]]

> [!info] How to use this note
> AIF-C01 distractors are rarely nonsense. They're usually **a real AWS service or technique that fits a neighbouring problem**, or a correct idea that's **too expensive, too deep or in the wrong place**. Learn the families below and you can eliminate 2 options on most items before you think hard.

## The 4-step elimination routine
1. **Underline the decisive noun or verb** in the stem: *scanned forms*, *speech*, *PII in S3*, *who made the API call*, *latest internal policies*, *tone of voice*, *least operational overhead*.
2. **Cross out options that solve a different problem**, even if they're AI services (e.g. Comprehend for a scanned PDF).
3. **Cross out options that are too heavy** (custom training, fine-tuning, self-hosting) when a managed or cheaper option meets the requirement.
4. Between the survivors, pick the one that matches the **qualifier**: *least effort*, *most cost-effective*, *most secure*, *without managing infrastructure*, *explainable*.

---

## Family 1 · The look-alike service
| Distractor | When it's wrong | What the stem actually needs |
|---|---|---|
| **Comprehend** for documents | Input is a scanned image/PDF, a form or a table | **Textract** (OCR + forms + tables), then Comprehend if you need entities/sentiment on the text |
| **Rekognition** for documents | Need the *text and structure* of a document | **Textract**. Rekognition does faces, labels, moderation and text in scenes/video |
| **Polly** for transcription | Audio → text | **Transcribe**. Polly is text → speech |
| **Transcribe** for a chatbot | Need intent recognition and a conversation flow | **Lex** (it uses speech recognition and NLU inside) |
| **Translate** for sentiment | Need opinion/sentiment | **Comprehend** |
| **SageMaker AI** for "a chatbot over our documents, quickly" | No custom model needed | **Bedrock Knowledge Bases** (or Amazon Quick for business users) |
| **Personalize** for generic predictions | Not a recommendation/ranking problem | SageMaker AI (custom), Canvas (no-code) |
| **CloudWatch** for "who did it" | Needs API activity / audit trail | **CloudTrail** (CloudWatch = metrics, logs, alarms) |
| **CloudTrail** for "is it compliant over time" | Needs resource configuration history and rules | **AWS Config** |
| **Inspector** for sensitive data | Needs PII discovery in S3 | **Macie** (Inspector = software vulnerabilities in EC2, ECR images, Lambda) |
| **Macie** for compliance reports | Needs AWS's SOC/ISO/PCI reports | **AWS Artifact** |
| **Trusted Advisor** for audits | Needs evidence or reports for an auditor | Artifact (AWS's reports) / CloudTrail + Config (your evidence). Trusted Advisor = best-practice checks (cost, security, limits) |
| **Secrets Manager** for encryption keys | Needs to encrypt data at rest | **KMS** (Secrets Manager stores and rotates credentials) |
| **Guardrails** for bias in training data | The bias comes from the dataset | Balanced/representative data, measured with **SageMaker Clarify** |
| **Clarify** for blocking harmful outputs at runtime | Needs inference-time filtering | **Bedrock Guardrails** |

🎯 If two options are both AI services, ask **what goes in and what comes out** (image → text, audio → text, text → audio, text → labels, text → text). Only one service matches that I/O.

---

## Family 2 · The over-engineered answer
- **Training a model from scratch** when a pre-trained AI service or FM already does the task. Pre-training costs the most (data, compute, expertise). It's right only if the stem says no existing model works *and* the company has huge proprietary data and budget.
- **Fine-tuning to add facts** that change often (prices, policies, inventory). Fine-tuned knowledge goes stale and needs retraining. → **RAG**.
- **Self-hosting an open-source FM on EC2/EKS** when the stem asks for *least operational overhead*. → **Bedrock** (serverless, API).
- **Building a custom ML pipeline** for a standard task (translation, OCR, transcription). → The matching managed AI service.
- **Provisioned Throughput** for spiky, low or unpredictable traffic. → **On-demand**. Provisioned Throughput fits steady, high, predictable volume, and it's needed for custom (fine-tuned) models in Bedrock.
- **Multi-agent system** for a single well-defined task. → A single prompt, a workflow or a single agent.

🎯 Qualifiers like *quickest*, *least effort*, *without ML expertise*, *without managing infrastructure* point to the most managed option.

---

## Family 3 · The wrong rung on the customization ladder
| Need in the stem | Right rung | Common wrong pick |
|---|---|---|
| Better instructions, format, a few examples | **Prompt engineering** (zero/few-shot, CoT, templates) | Fine-tuning |
| Answers from current, private or citable documents | **RAG** (Bedrock Knowledge Bases) | Fine-tuning, continued pre-training |
| Consistent style, tone, format, a specialist task with labeled examples | **Fine-tuning** (instruction tuning with prompt–completion pairs) | RAG (it adds facts, not behaviour) |
| Domain language (medical, legal) from lots of *unlabeled* text | **Continued pre-training** | Fine-tuning (needs labeled pairs) |
| Smaller, cheaper, faster model with similar quality on a task | **Model distillation** (teacher → student) | Bigger model, provisioned throughput |
| A brand-new model that nothing else can provide | **Pre-training from scratch** | (rarely the answer) |

> [!warning] Trap
> "Fine-tuning reduces hallucinations about our latest policies" is wrong. Grounding in retrieved sources (RAG + contextual grounding checks) does that. Fine-tuning shapes *behaviour*.

---

## Family 4 · The parameter that can't do the job
- **Raising temperature to improve accuracy.** Temperature controls randomness/creativity. For factual, consistent output, *lower* it. Neither direction adds knowledge.
- **Raising max tokens to fix truncated *thinking*.** Max tokens only caps response length. It fixes cut-off answers, not wrong answers.
- **A bigger context window instead of retrieval.** Stuffing every document into each prompt costs more tokens, adds latency and dilutes attention. RAG retrieves only the relevant chunks.
- **Top-p/top-k to enforce a format.** Use instructions, examples, templates or structured output instead.
- **Stop sequences as a safety control.** They end generation at a string. For harmful content use Guardrails.

---

## Family 5 · The wrong metric
| Situation | Right metric | Distractor |
|---|---|---|
| Missing a positive is costly (fraud, cancer, safety defect) | **Recall** (sensitivity) | Accuracy |
| A false alarm is costly (blocking legit mail, wrongly declining a customer) | **Precision** | Recall |
| Imbalanced classes, need balance | **F1 score** (or AUC-ROC to compare classifiers across thresholds) | Accuracy (99% "accurate" by always predicting the majority class) |
| Predicting a number (price, demand) | **RMSE / MAE / R²** | Accuracy, F1 (classification metrics) |
| Summarization quality vs reference | **ROUGE** (recall-oriented) | BLEU |
| Translation quality vs reference | **BLEU** (precision-oriented) | ROUGE |
| Meaning, not exact words | **BERTScore** (embedding similarity) | ROUGE/BLEU |
| Open-ended quality at scale, no reference | **LLM-as-a-judge** (calibrated against humans) | Exact-match |
| Business success | Task completion rate, CSAT, cost per interaction, conversion, ROI, AHT | Model accuracy alone |

🎯 Business stems ("did the assistant deliver value?") want **business metrics**. Technical stems ("how good are the summaries?") want **model metrics**.

---

## Family 6 · Detective instead of preventive (and vice versa)
- **Logging/monitoring offered as the fix** for a data-exposure risk. CloudTrail and CloudWatch *record*; IAM least privilege, encryption, PrivateLink, Guardrails and Macie remediation *prevent or reduce*.
- **Asking the model to behave** ("tell the model not to reveal PII") instead of a control (Guardrails sensitive-information filter, IAM, redaction before training).
- **Human review of every output** when the stem asks for scale: use **Amazon A2I** to route only low-confidence or sampled predictions to humans.
- The reverse trap: picking only a preventive control when the stem asks for an **audit trail** or **evidence** → CloudTrail, Bedrock model invocation logging, Config, Artifact.

---

## Family 7 · Shared responsibility misread
| Statement | Verdict |
|---|---|
| "AWS is responsible for the IAM policies on our Bedrock usage" | ✗ IAM is **customer** |
| "AWS secures the infrastructure that runs Bedrock and SageMaker AI" | ✓ **AWS** (security *of* the cloud) |
| "Using a managed service removes our responsibility for the data we send" | ✗ Your data, access and how you use outputs stay yours |
| "Bedrock uses our prompts to improve the base models" | ✗ Prompts and completions aren't used to train base models or shared with providers |
| "Fine-tuning in Bedrock modifies the provider's public model" | ✗ It creates a private copy for your account |
| "The higher your Scoping Matrix scope (consumer app → self-trained model), the more you own" | ✓ Scope 1 you own least; Scope 5 you own data, training, model and app |

---

## Family 8 · Responsible-AI word swaps
- **Transparency vs explainability.** *Transparency* = being open about how the system was built and used (data, intended use, limitations: Model Cards, AI Service Cards). *Explainability* = why a specific prediction came out (SHAP feature importance in Clarify).
- **Bias vs variance.** In ML-error terms, *bias* = too simple, underfitting (bad on training and test). *Variance* = too complex, overfitting (great on training, bad on test). *Bias* in the fairness sense = unfair outcomes for groups. Read which one the stem means.
- **Fairness vs accuracy.** A more accurate model can still be unfair to a subgroup. Use subgroup analysis.
- **Hallucination fixes.** RAG grounding, contextual grounding checks, lower temperature, output validation and human review. Not "more training epochs" and not "larger model" by itself.
- **Interpretable vs performant.** Linear models and decision trees are interpretable. Deep neural networks and FMs perform better on complex tasks but are less interpretable. If the stem says a regulator requires explaining each decision → prefer the interpretable model or add explainability tooling.

---

## Family 9 · "AI isn't the answer here"
Guide 1.2 explicitly tests when **not** to use AI/ML:
- The outcome must be **exact and deterministic** (calculating tax, applying a fixed rule) → rules or code, not a prediction.
- The **cost exceeds the benefit** (low volume, simple task, no data).
- **No data or bad data** to learn from.
- High-stakes decisions needing **full explainability** where a black-box model isn't allowed → traditional interpretable ML or rules.

---

## Family 10 · Agentic and v1.2 vocabulary mix-ups
| Confusion | Correct reading |
|---|---|
| RAG vs agent | RAG *retrieves and answers*. An agent *plans, calls tools/APIs and takes actions* over several steps (it may use RAG as one tool). |
| MCP vs API Gateway | **MCP (Model Context Protocol)** is an open standard for connecting agents/LLM apps to tools and data sources. It's not an AWS networking service. |
| Bedrock Agents vs AgentCore | **Bedrock Agents**: managed, configure an agent (instructions, action groups, knowledge bases). **AgentCore**: services to deploy and operate agents built with any framework or model at scale (Runtime, Memory, Gateway, Identity, Policy, Observability, tools). |
| Strands Agents vs AgentCore | **Strands Agents** = open-source SDK to *build* agents in code. **AgentCore** = where you *run and govern* them. |
| Kiro vs Bedrock | **Kiro** = AI IDE / developer tool for spec-driven coding with agents. Bedrock = FM platform for building your own GenAI apps. |
| Amazon Quick vs Bedrock | **Amazon Quick** = ready-made agentic workspace for business users (BI, research, automation over company data). Bedrock = builder platform. |
| Prompt caching vs response caching | Prompt caching reuses a repeated **prompt prefix** to cut cost and latency. It doesn't return a stored answer. |
| Prompt Management vs Guardrails | Prompt Management = store, version and test prompt templates with variables. Guardrails = safety policies. |
| Context engineering vs prompt engineering | Prompt engineering = how you word the instruction. Context engineering = choosing and managing *everything* in the context window (retrieved docs, memory, tool results, history) within the token budget. |

---

## Ten-second checklist before you click
- [ ] Does the option match the **input and output** in the stem?
- [ ] Is it the **least effort / most managed** option that meets the need?
- [ ] Is it the **cheapest rung** of the customization ladder that works?
- [ ] Does the metric match the **cost of the error** (or the business goal)?
- [ ] Is it a **control** (prevents) or a **record** (detects), and which did the stem ask for?
- [ ] Is the responsibility on the **customer or AWS** side?
- [ ] For "Choose 2", did you pick **exactly two**, each true on its own?
