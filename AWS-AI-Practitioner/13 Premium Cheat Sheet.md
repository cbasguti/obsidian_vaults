---
tags: [aif-c01, review]
---
# 13 Premium Cheat Sheet ⭐
Back: [[00 Home]] · Flashcards: [[09 Flashcards]] · Practice: [[10 Practice Exam]] · Services: [[06 AWS AI Services Map]] · Traps: [[07 Anti-Patterns & Distractors]]

> [!tip] How to use this note (≈ 75–90 min)
> 1. **§1–§3**: format, golden rules and stem signals → 10 min
> 2. **§4–§8**: the 5 domains, every task statement (1.1–5.2). Prioritise **D3 → D2 → D1 → D5 → D4** → 55 min
> 3. **§9–§11**: service map, last 20 traps, final checklist → 15 min
> Exam morning: only §2, §3, §10 and §11.

> [!info] Source
> Domains, weights and task statements come from the **official AIF-C01 exam guide, v1.2 (29 October 2026)**. Explanations, examples and product details are study material, not guide text: check them against the AWS docs. Duration and price aren't in the guide; they come from the AWS certification page and can change.

---

## 1. The exam in 30 seconds
| Fact | Value |
|---|---|
| Code | **AIF-C01**: AWS Certified AI Practitioner (Foundational) |
| Items | **65**: **50 scored** + **15 unscored** (not identified) |
| Types | **Multiple choice** (1 of 4) · **multiple response** (2+ of 5+; no partial credit) |
| Time | **90 min** → ≈ **1 min 23 s per item** · ESL **+30 min** if requested before booking |
| Pass mark | **Scaled 700** on 100–1,000 · **compensatory** (overall, not per domain) |
| Guessing | **No penalty**: blanks are wrong, so answer everything |
| Price · delivery | **$100 USD** · Pearson VUE online (OnVUE) or test centre |
| Prerequisites | None · target: up to **6 months** of AI/ML on AWS, *uses* rather than *builds* |
| Validity | **3 years** · retake after a fail: wait **14 days** · pass → 50% voucher for the next exam |

**Expected scored items per domain** (50 × weight):
| # | Domain | Weight | ≈ Items | Detail |
|---|---|---|---|---|
| 1 | Fundamentals of AI and ML | 20% | **10** | [[01 Fundamentals of AI & ML]] |
| 2 | Fundamentals of Generative AI | 24% | **12** | [[02 Fundamentals of Generative AI]] |
| 3 | Applications of Foundation Models | **28%** | **14** | [[03 Applications of Foundation Models]] |
| 4 | Guidelines for Responsible AI | 14% | **7** | [[04 Guidelines for Responsible AI]] |
| 5 | Security, Compliance, and Governance for AI Solutions | 14% | **7** | [[05 Security, Compliance & Governance]] |

> D2 + D3 = **52%**: GenAI on AWS is the heart of the exam. D4 + D5 are mostly "which service / which control" questions: cheap points.

**Out of scope (don't overthink):** coding models, feature engineering, hyperparameter tuning, building pipelines, maths/stats, *implementing* security or governance frameworks. You must **recognize** these, not do them.

---

## 2. The 15 golden rules of AIF-C01
1. **Keyword → service.** Most items hide one phrase that names the service ("scanned forms" → Textract, "PII in S3" → Macie, "who called the API" → CloudTrail).
2. **Most managed option that meets the need wins.** Pre-trained AI service > SageMaker custom model; Bedrock > self-hosted FM, unless the stem demands control or customization.
3. **Customization ladder, lowest rung first:** prompt engineering → RAG → fine-tuning → continued pre-training → pre-training from scratch.
4. **Fresh or private facts → RAG.** Not fine-tuning, not a bigger model, not higher temperature.
5. **Style, tone, format, specialist task → fine-tuning** (labeled pairs). **Unlabeled domain corpus → continued pre-training.**
6. **Labels decide the learning type.** Labels → supervised; none → unsupervised; reward → reinforcement; human rankings → RLHF.
7. **Category → classification; number → regression; groups without labels → clustering.**
8. **Match the metric to the costly error.** Missed positives costly → recall. False alarms costly → precision. Imbalanced → F1. Accuracy alone misleads on imbalanced data.
9. **Temperature changes randomness, not knowledge.** Low for facts and extraction, high for creative work.
10. **Guardrails filter at inference; data fixes bias.** Bedrock Guardrails ≠ training. Biased data → balanced, representative data + Clarify to measure.
11. **Explainability → SageMaker Clarify (SHAP) + Model Cards.** Strict regulation can favour a simpler, interpretable model.
12. **Shared responsibility.** AWS secures the infrastructure and managed service; you own data, IAM, encryption choices, prompts and use of outputs.
13. **Your data stays yours in Bedrock.** Not used to train base models; fine-tuning creates a private copy; PrivateLink keeps traffic off the internet; KMS encrypts.
14. **Audit = CloudTrail; config compliance = Config; compliance reports = Artifact; vulnerabilities = Inspector; best-practice checks = Trusted Advisor.**
15. **Agents act; RAG retrieves; MCP connects.** Multi-step actions with APIs → Bedrock Agents / AgentCore. Answers from documents → Knowledge Bases. Standard tool/data connection → MCP.

---

## 3. Stem signals → answer
| If the stem says… | Think… |
|---|---|
| "least operational overhead", "no ML expertise" | Managed AI service or Bedrock; SageMaker Canvas for no-code ML |
| "company documents", "up-to-date", "cite sources" | RAG with **Bedrock Knowledge Bases** |
| "multi-step tasks", "call APIs", "book", "take actions" | **Bedrock Agents** / **AgentCore** |
| "connect agents to tools/data in a standard way" | **MCP** |
| "block topics", "filter harmful content", "redact PII in responses" | **Bedrock Guardrails** |
| "hallucination in RAG answers" | Guardrails **contextual grounding check**, better retrieval, low temperature |
| "same output every time", "deterministic" | Temperature ≈ 0 (and still not guaranteed) or a non-ML rule |
| "consistent format / brand voice" | Few-shot or fine-tuning |
| "unlabeled domain documents to learn terminology" | **Continued pre-training** |
| "smaller, cheaper model with similar quality" | **Model distillation** |
| "steady high volume, guaranteed throughput", "custom model" | **Provisioned Throughput** |
| "large offline job, lower cost" | **Batch inference** |
| "repeated long prompt prefix" | **Prompt caching** |
| "peak traffic, throttling across Regions" | **Cross-region inference** |
| "version and reuse prompts" | **Bedrock Prompt Management** |
| "compare models", "human/LLM judges" | **Bedrock Model Evaluation** |
| "bias in data or model", "feature importance" | **SageMaker Clarify** |
| "document the model's intended use and risks" | **SageMaker Model Cards** |
| "humans review low-confidence predictions" | **Amazon A2I** |
| "label data" | **SageMaker Ground Truth** |
| "detect drift in production" | **SageMaker Model Monitor** |
| "PII in S3" | **Amazon Macie** |
| "private connection, no internet" | **AWS PrivateLink** / VPC endpoints |
| "who did what, when" | **AWS CloudTrail** |
| "SOC / ISO / PCI reports" | **AWS Artifact** |
| "classify our GenAI use to pick controls" | **Generative AI Security Scoping Matrix** |

---

## 4. Domain 1: Fundamentals of AI and ML (20%)

### 1.1 Concepts & terminology
| Term | One-liner |
|---|---|
| AI ⊃ ML ⊃ deep learning ⊃ GenAI | Broad field → learn from data → multi-layer neural nets → generate new content |
| Agentic AI | Systems that plan and act over multiple steps with tools and memory |
| Neural network | Layers of weighted nodes; deep = many layers |
| Computer vision / NLP | Images & video / human language |
| Algorithm vs model | Procedure vs trained artifact |
| Training vs inference | Learning parameters vs using them to predict |
| LLM | Transformer trained on huge text; predicts next token |
| Bias / variance | Too simple (underfit) / too sensitive (overfit) |
| Fairness | No systematic disadvantage to groups |

**Fit:**
| | Training perf | New-data perf | Cause | Fix |
|---|---|---|---|---|
| Underfit | Poor | Poor | High bias, too simple | More complex model, more features, train longer |
| Good fit | Good | Good | — | — |
| Overfit | Excellent | Poor | High variance, memorizing | More/diverse data, regularization, simpler model, early stopping |

**Inference types (SageMaker AI terms):**
| Type | Use when | Note |
|---|---|---|
| Real-time | Interactive, low latency | Persistent endpoint, always on |
| Serverless | Intermittent/unpredictable traffic | No instances, cold starts, pay per use |
| Asynchronous | Large payloads, long processing | Queued, can scale to zero |
| Batch (transform) | Bulk offline predictions | No endpoint, cheapest per prediction |

**Data types:** labeled / unlabeled · structured (tabular) / unstructured (text, image, audio, video) · time-series · image · text.

**Learning types:**
| Type | Data | Typical tasks |
|---|---|---|
| Supervised | Labeled | Classification, regression |
| Unsupervised | Unlabeled | Clustering, dimensionality reduction, anomaly detection |
| Reinforcement | Reward signal | Robotics, games, routing (e.g., AWS DeepRacer) |
| Semi-supervised | Few labels + many unlabeled | Labeling at scale |
| Self-supervised | Labels from the data itself | FM pre-training (predict next token) |
| RLHF | Human preference rankings | Aligning FMs to helpful/harmless answers |

### 1.2 Use cases
- **AI adds value:** assist decisions, scale, automate, find patterns. **Not appropriate:** an exact/deterministic outcome is required, cost > benefit, not enough quality data.
- **Technique picker:** number → **regression** · category → **classification** · groups, no labels → **clustering** · outliers → **anomaly detection** · future values → **forecasting**.
- **Real-world apps:** CV, NLP, speech, recommendations, fraud detection, forecasting, knowledge bases, agentic AI.
- **Traditional ML vs FM:**

| Prefer traditional ML when | Prefer an FM when |
|---|---|
| Strict explainability/regulation | Broad language/vision/generation tasks |
| Narrow structured (tabular) task | Little labeled data |
| Tight latency/cost, plenty of labels | Fast time to market, conversational UX |

### 1.3 ML lifecycle & MLOps
```
Business goal → Collect data → Prepare / feature engineering → Train → Evaluate → Deploy → Monitor → Retrain
```
| Stage | AWS service / SageMaker AI feature |
|---|---|
| Store data | Amazon S3 |
| Collect / catalog / ETL | AWS Glue (Data Catalog), Amazon EMR, AWS Data Exchange, Lake Formation |
| Clean without code | AWS Glue DataBrew · SageMaker Data Wrangler |
| Label | SageMaker Ground Truth |
| Store features | SageMaker Feature Store |
| Build no-code / AutoML | SageMaker Canvas · SageMaker Autopilot |
| Pre-trained models | SageMaker JumpStart · Amazon Bedrock |
| Train / tune | SageMaker training jobs · Automatic Model Tuning |
| Track experiments | SageMaker Experiments / MLflow |
| Bias & explainability | SageMaker Clarify |
| Version & approve | SageMaker Model Registry |
| Automate (CI/CD) | SageMaker Pipelines |
| Deploy | SageMaker endpoints (real-time, serverless, async, batch) |
| Monitor drift | SageMaker Model Monitor |
| Human review | Amazon A2I |
| Document | SageMaker Model Cards |
| BI over results | Amazon Quick |
| Build GenAI apps with an agentic IDE | Kiro |

- **FM sources:** open-source pre-trained, proprietary via API, custom-trained.
- **Production:** managed API (Bedrock: no infra, pay per token) vs self-hosted (SageMaker/EC2: control, you manage scale).
- **MLOps concepts:** experimentation, repeatable processes, scalable systems, technical debt, production readiness, monitoring, retraining.
- **Drift:** data drift (inputs change) · concept drift (relationship changes) → monitor → retrain.

**Classification metrics (confusion matrix):**
| Metric | Formula | Pick it when |
|---|---|---|
| Accuracy | (TP+TN)/all | Balanced classes, equal error costs |
| Precision | TP/(TP+FP) | **False positives are costly** (spam blocking real mail, wrongful fraud blocks) |
| Recall | TP/(TP+FN) | **False negatives are costly** (disease, fraud missed, safety) |
| F1 | 2·P·R/(P+R) | Imbalanced data, need a balance |
| AUC-ROC | Area under curve | Compare classifiers across thresholds |

**Regression metrics:** MAE, MSE, RMSE (lower is better), R² (closer to 1 is better).
**Business metrics:** cost per user, development cost, customer feedback, ROI.

---

## 5. Domain 2: Fundamentals of Generative AI (24%)

### 2.1 Concepts
| Concept | One-liner |
|---|---|
| Token | Word piece; unit for limits and pricing |
| Chunking | Splitting docs before embedding (fixed, semantic, hierarchical) |
| Embedding / vector | Numbers representing meaning; similar = close |
| Vector DB | Similarity search over embeddings |
| Transformer | Self-attention architecture behind LLMs |
| FM | Large pre-trained model adaptable to many tasks |
| Multimodal | More than one data type in/out |
| Diffusion | Generates images by denoising |
| Context window | Max tokens per request (input + output) |
| Context engineering | Choosing what goes into context: instructions, retrieved data, history, tool results |
| Prompt engineering | Crafting inputs to steer outputs |

- **Use cases:** image/video/audio generation, summarization, assistants, translation, code generation, customer service agents, search, recommendations.
- **FM lifecycle:** data selection → model selection → pre-training → fine-tuning → evaluation → deployment → feedback.
- **Token pricing:** pay per input + output token (output usually pricier). Longer prompts → more cost and latency. Levers: shorter prompts, smaller model, caching, batch.

### Agentic AI essentials
| Concept | Meaning |
|---|---|
| Agent | FM + reasoning loop + tools + memory to complete multi-step goals |
| Tool use | Model picks a tool + arguments; app executes and returns result |
| MCP | Open standard to connect agents to tools and data sources |
| Memory | Short-term (session) and long-term (across sessions) |
| Multi-agent patterns | Supervisor/orchestrator + sub-agents, sequential, parallel, hierarchical, swarm/peer |
| Communication | Agents hand off tasks/messages (e.g., agent-to-agent protocols) |
| Workflow orchestration | Sequencing model calls, tools and agents with branching and retries |

### 2.2 Capabilities & limitations
| Advantages | Disadvantages |
|---|---|
| Adaptability | Hallucinations |
| Responsiveness | Limited interpretability |
| Conversational | Inaccuracy |
| Content generation | Nondeterminism |

- **Model selection factors:** type, performance, capabilities, constraints, compliance, cost, latency, complexity.
- **Business metrics:** cross-domain performance, ROI, efficiency, conversion rate, ARPU, accuracy, customer lifetime value.

### 2.3 AWS GenAI stack
| Service | What it is |
|---|---|
| **Amazon Bedrock** | Serverless API to FMs (Amazon Nova and third-party) + Knowledge Bases, Agents, Guardrails, evaluation, customization |
| **Amazon Nova** | Amazon's own FMs (text, multimodal, image, video) |
| **SageMaker AI** | Build/train/deploy your own models; full control |
| **SageMaker JumpStart** | Hub of pre-trained/open models deployed on your SageMaker endpoints |
| **Bedrock AgentCore** | Deploy and operate agents at scale: Runtime, Memory, Identity, Gateway, Code Interpreter, Browser, Observability, Policy |
| **Strands Agents** | Open-source SDK for model-driven agents |
| **Kiro** | Agentic IDE, spec-driven development |
| **Amazon Quick** | Agentic workspace for business users: BI, research, chat agents, automation |
| **AWS Transform** | Agentic modernization of legacy workloads |

- **Advantages of AWS GenAI services:** accessibility, lower barrier to entry, efficiency, cost-effectiveness, speed to market.
- **Infrastructure benefits:** security, compliance, shared responsibility, safety.

**Bedrock pricing and throughput options:**
| Option | Use when |
|---|---|
| On-demand | Variable traffic, pay per token, no commitment |
| Batch inference | Large offline jobs, lower price, results later (S3 in/out) |
| Provisioned Throughput | Steady high volume, guaranteed capacity; needed for most custom models |
| Cross-region inference | Spikes/throttling: route across Regions for throughput |
| Prompt caching | Repeated long prefixes: lower cost and latency |
| Smaller / distilled model | Cut cost and latency when quality allows |

Cost trade-offs to weigh: responsiveness, availability, redundancy, performance, regional coverage, token pricing, provisioned throughput, custom models.

---

## 6. Domain 3: Applications of Foundation Models (28%)

### 3.1 Design considerations
**FM selection criteria:** cost · modality · latency · multilingual · model size · complexity · customization · input/output length · prompt caching support.

**Inference parameters:**
| Parameter | Effect | Low value | High value |
|---|---|---|---|
| Temperature | Randomness | Deterministic, factual | Creative, varied |
| Top-p | Cumulative probability cutoff | Fewer, likely tokens | Wider choice |
| Top-k | Number of candidate tokens | Conservative | Diverse |
| Max tokens | Output length cap | Short, cheaper | Long |
| Stop sequences | Where generation ends | — | — |

**RAG flow:**
```
Docs (S3) → chunk → embed → vector store
Query → embed → similarity search → top-k chunks → augmented prompt → FM → answer + citations
```
- Managed: **Bedrock Knowledge Bases** (data sources incl. S3, web crawler, Confluence, SharePoint, Salesforce).
- **Vector stores (guide list):** OpenSearch Service (incl. Serverless), Aurora (pgvector), Neptune (graph/GraphRAG), RDS for PostgreSQL (pgvector). Also seen: DocumentDB, MemoryDB/ElastiCache, S3 Vectors.

**Customization cost ladder:**
| Approach | Changes weights? | Data | Cost | Use for |
|---|---|---|---|---|
| In-context learning (prompting) | No | Examples in prompt | $ | Quick format/task steering |
| RAG | No | Documents in a vector store | $$ | Fresh, private, citable facts |
| Fine-tuning | Yes | Labeled prompt–response pairs | $$$ | Style, tone, task specialization |
| Distillation | Yes (student) | Teacher outputs / prompts | $$$ | Smaller, faster, cheaper model |
| Continued pre-training | Yes | Large unlabeled domain corpus | $$$$ | Domain vocabulary/knowledge |
| Pre-training from scratch | Yes | Massive data | $$$$$ | Almost never the right answer |

**AI agents in business:** customer service actions, order/claims processing, IT helpdesk, booking, research assistants. Bedrock Agents use **action groups** (APIs via Lambda/OpenAPI) + knowledge bases.

### 3.2 Prompt engineering
**Prompt parts:** instruction · context · input data · output format · examples · negative prompts (what to avoid).

| Technique | What | When |
|---|---|---|
| Zero-shot | No examples | Simple, common tasks |
| One-shot | One example | Show format once |
| Few-shot | Several examples | Consistent format, edge cases |
| Chain-of-thought | "Think step by step" | Multi-step reasoning, maths, logic |
| Prompt template | Reusable prompt with variables | Consistency at scale |
| Role / persona | "You are a…" | Tone and expertise |

**Best practices:** specific and concise, give context, state format, experiment and iterate, use guardrails, discovery, break into multiple comments/steps.

**Risks:**
| Attack | What happens | Mitigation |
|---|---|---|
| Prompt injection | Input overrides instructions | Guardrails prompt-attack filter, input validation, least privilege |
| Jailbreaking | Bypass safety rules | Guardrails, content filters |
| Hijacking | Model does attacker's task | Separate instructions from data, restrict tools |
| Exposure / leaking | Reveals system prompt or data | Don't put secrets in prompts, output filtering |
| Poisoning | Corrupt training/RAG data | Curate sources, access control, data validation |

**Bedrock Prompt Management:** create, test, version and share prompts with variables; call a specific version from apps or Flows → reproducibility and rollback. **Bedrock Flows** chain prompts, models, knowledge bases, Lambda and conditions into a workflow.

### 3.3 Training & fine-tuning
| Method | Data | Purpose |
|---|---|---|
| Pre-training | Massive unlabeled | Create the FM (self-supervised) |
| Continued pre-training | Unlabeled domain text | Domain knowledge/vocabulary |
| Fine-tuning | Labeled pairs | Specialize behaviour/task |
| Instruction tuning | Instruction–response pairs | Follow instructions |
| Domain adaptation | Domain data | Legal, medical, finance fluency |
| Transfer learning | Reuse a trained model | Start from existing knowledge |
| RLHF | Human rankings → reward model | Align with human preferences |
| Distillation | Teacher → student | Smaller, cheaper model |

**Data prep:** curation, governance, size, labeling quality, representativeness, RLHF feedback. Bedrock: data in **S3** (JSONL), output is a **private custom model**, run it with **Provisioned Throughput** (or supported on-demand options).

### 3.4 Evaluation
| Metric / method | Measures | Use for |
|---|---|---|
| ROUGE | Recall of n-gram overlap | Summarization |
| BLEU | Precision of n-gram overlap | Translation |
| BERTScore | Semantic similarity (embeddings) | Paraphrase/meaning |
| Perplexity | Prediction quality (lower = better) | Language modelling |
| LLM-as-a-judge | Model scores outputs on criteria | Scalable quality checks; validate vs humans |
| Human evaluation | Subjective quality | Tone, helpfulness, brand fit, high stakes |
| Benchmark datasets | Standard comparison | Compare models objectively |

- **Bedrock Model Evaluation:** automatic (built-in metrics), human (your team or AWS-managed), LLM-as-a-judge; also **RAG evaluation** (retrieval + generation).
- **Evaluating apps:** RAG → retrieval relevance, context coverage, faithfulness/groundedness, answer relevance · agents → task completion, correct tool choice, steps, errors, cost · workflows → end-to-end success.
- **Business alignment:** task completion rate, user satisfaction, cost per interaction, productivity, user engagement.

---

## 7. Domain 4: Guidelines for Responsible AI (14%)

### 4.1 Responsible AI development
**Guide features:** bias · fairness · inclusivity · robustness · safety · veracity.
**AWS core dimensions:** fairness · explainability · privacy & security · safety · controllability · veracity & robustness · governance · transparency.

| Tool | Responsible AI job |
|---|---|
| **Bedrock Guardrails** | Denied topics, content filters (hate, insults, sexual, violence, misconduct, prompt attacks), word filters, PII redaction, contextual grounding checks, automated reasoning checks; works across models and via ApplyGuardrail API |
| **SageMaker Clarify** | Bias detection (pre- and post-training), explainability (SHAP feature attributions) |
| **SageMaker Model Monitor** | Bias/quality drift in production |
| **Amazon A2I** | Human review of low-confidence predictions |
| **SageMaker Ground Truth** | Human labeling, incl. RLHF-style feedback |
| **Bedrock Model Evaluation** | Evaluate toxicity, robustness, accuracy |
| **AWS AI Service Cards** | AWS's own documentation of intended use and limitations |

- **Responsible model selection:** environmental impact and sustainability → smallest/efficient model that meets the need, efficient hardware.
- **Legal risks:** IP infringement claims · biased outputs · loss of customer trust · end-user risk · hallucinations.
- **Good datasets:** inclusive, diverse, curated sources, balanced.
- **Bias & variance effects:** unfair outcomes for demographic groups, inaccuracy, overfitting/underfitting.
- **Detect & monitor:** label-quality analysis, human audits, **subgroup analysis**.

> Biased training data → fix the **data** (more representative, balanced). A guardrail alone does not remove bias from a model.

### 4.2 Transparency & explainability
| Transparent (interpretable) | Opaque (black box) |
|---|---|
| Linear/logistic regression, decision trees | Deep neural nets, LLMs |
| You see how it decides | Needs post-hoc explanation (SHAP) |
| Often less accurate on complex tasks | Often more capable |

- **Tools:** SageMaker Model Cards, Bedrock Model Evaluations, open-source models, data transparency, licensing.
- **Trade-off:** interpretability vs performance; safety controls can also limit openness.
- **Human-centered design:** user-feedback mechanisms, transparency about AI decisions, clear disclosure that AI is involved.

---

## 8. Domain 5: Security, Compliance, and Governance (14%)

### 5.1 Securing AI systems
**Shared responsibility:**
| AWS (of the cloud) | You (in the cloud) |
|---|---|
| Physical infrastructure, hardware, network | Data and its classification |
| Managed service operation (Bedrock, SageMaker) | IAM users, roles, policies |
| Host/hypervisor patching | Encryption choices, keys usage |
| | Prompts, guardrail config, use of outputs |

| Control | Service / feature |
|---|---|
| Access control | **IAM** roles, policies, least privilege |
| Encryption at rest | **KMS** (customer managed keys for custom models, KBs, S3) |
| Encryption in transit | TLS |
| Private network path | **PrivateLink**, VPC endpoints |
| Sensitive data discovery | **Macie** (PII in S3) |
| Secrets | **Secrets Manager** |
| Agent identity/credentials | **AgentCore Identity** |
| Agent action rules | **Policy in AgentCore** (deterministic, outside agent code) |
| Content/PII filtering | **Bedrock Guardrails** |
| Vulnerabilities | **Inspector** |

- **Bedrock data privacy:** prompts/outputs not used to train base models or shared with providers; fine-tunes are private copies.
- **Source citation & data origins:** data lineage, data cataloging (Glue Data Catalog), SageMaker Model Cards, citations in RAG answers.
- **Secure data engineering:** assess data quality, privacy-enhancing technologies (masking, anonymization, tokenization, differential privacy), access control, integrity.
- **Security considerations:** app security, threat detection, vulnerability management, infrastructure protection, prompt injection, encryption, data leakage prevention, output filtering/validation, audit logging of AI interactions, toxicity.
- **Hallucination detection & grounding:** RAG grounding, output validation, confidence scoring, contextual grounding checks.

### 5.2 Governance & compliance
| Need | Service |
|---|---|
| Who called which API, when | **CloudTrail** |
| Metrics, logs, alarms; Bedrock invocation logs | **CloudWatch** (invocation logging to CloudWatch Logs/S3) |
| Resource configuration compliance over time | **AWS Config** |
| Vulnerability scanning | **Amazon Inspector** |
| AWS compliance reports & agreements | **AWS Artifact** |
| Best-practice checks (cost, security, limits) | **Trusted Advisor** |
| Architecture review vs pillars (ML / GenAI lenses) | **Well-Architected Tool** |
| Data lake permissions | **Lake Formation** |
| Cost guardrails | **AWS Budgets**, **Cost Explorer** |

- **Data governance strategies:** lifecycles, logging, residency, monitoring, observation, retention.
- **Governance processes:** policies, review cadence, review strategies, frameworks, transparency standards, team training.

**Generative AI Security Scoping Matrix:**
| Scope | You… | Example | You own |
|---|---|---|---|
| 1 Consumer app | Use a public GenAI app | Public chatbot | Least |
| 2 Enterprise app | Use a SaaS app with GenAI features | Enterprise tool with built-in AI | |
| 3 Pre-trained models | Build on an existing FM | App on Bedrock FMs | |
| 4 Fine-tuned models | Customize an FM with your data | Bedrock fine-tune | |
| 5 Self-trained models | Train from scratch | Your own FM | Most |

Higher scope → more of the security, data and governance responsibility is yours.

---

## 9. Service map (one line each)
| Service | Trigger phrase |
|---|---|
| Transcribe | Speech → text, call analytics, subtitles |
| Polly | Text → speech |
| Translate | Language translation |
| Comprehend | Sentiment, entities, key phrases, PII, topics in text |
| Lex | Chatbot/voice bot with intents and slots |
| Rekognition | Image/video objects, faces, moderation |
| Textract | Text, forms, tables from scanned documents |
| Personalize | Recommendations |
| Bedrock | Serverless FMs + RAG + agents + guardrails |
| AgentCore | Run agents in production securely |
| Nova | Amazon FMs |
| SageMaker AI / JumpStart | Custom ML / pre-trained model hub |
| Kiro · Strands Agents · Quick · Transform | Agentic IDE · agent SDK · business AI workspace · modernization |
| OpenSearch · Aurora · Neptune · RDS PostgreSQL | Vector stores |
| Glue · DataBrew · EMR · Lake Formation · Redshift · Data Exchange | ETL/catalog · no-code prep · big data · data lake governance · warehouse · 3rd-party data |
| CloudTrail · CloudWatch · Config · Trusted Advisor · Well-Architected Tool | Audit · monitor · config compliance · best practices · architecture review |
| Artifact · IAM · Inspector · KMS · Macie · Secrets Manager | Reports · access · vulnerabilities · keys · PII in S3 · secrets |
| S3 · S3 Glacier | Datasets/models · archive |
| EC2 · Lambda · ECS · EKS | Compute · serverless · containers · Kubernetes |
| DynamoDB · DocumentDB · ElastiCache | NoSQL · MongoDB-compatible · cache |
| CloudFront · VPC | CDN · private network |
| Budgets · Cost Explorer | Spend alerts · cost analysis |

More detail: [[06 AWS AI Services Map]].

---

## 10. Last 20 traps
1. **Fine-tuning for fresh facts** → wrong; use RAG.
2. **Raising temperature to "improve accuracy"** → wrong; lower it, or ground with RAG.
3. **Accuracy on imbalanced data** → misleading; use precision/recall/F1.
4. **Recall vs precision swapped** → recall when misses hurt, precision when false alarms hurt.
5. **Pre-training from scratch** → almost never the answer at this level.
6. **SageMaker custom model when a managed AI service fits** → over-engineering.
7. **Comprehend vs Textract** → Comprehend analyzes text meaning; Textract pulls text out of documents.
8. **Transcribe vs Polly** → speech→text vs text→speech.
9. **Rekognition for documents** → no; Textract for forms and tables.
10. **Macie vs Guardrails** → Macie finds PII in S3; Guardrails redacts PII in prompts/responses.
11. **CloudTrail vs CloudWatch vs Config** → API audit vs metrics/logs vs configuration compliance.
12. **Artifact vs Inspector** → Artifact gives AWS's compliance reports; Inspector scans vulnerabilities.
13. **Guardrails to fix training-data bias** → no; fix the data, measure with Clarify.
14. **Clarify vs Model Monitor** → Clarify detects bias/explains; Model Monitor watches drift over time (can use Clarify metrics).
15. **"Bedrock trains on your prompts"** → false.
16. **Provisioned Throughput for spiky low traffic** → wrong; on-demand. PT for steady volume/custom models.
17. **Continued pre-training needs labels** → no; unlabeled domain data. Fine-tuning needs labels.
18. **RAG = agents** → RAG retrieves context; agents plan and take actions with tools.
19. **ROUGE vs BLEU** → ROUGE summarization (recall), BLEU translation (precision).
20. **AWS responsible for your IAM/data** → no; that's your side of shared responsibility.

---

## 11. Final checklist (exam morning)
1. Learning types: supervised (labels), unsupervised (no labels), reinforcement (reward), RLHF (human rankings).
2. Regression = number · classification = category · clustering = groups.
3. Precision (FP costly) · recall (FN costly) · F1 (imbalanced) · ROUGE / BLEU / BERTScore.
4. Inference: real-time · serverless · async · batch, and when each fits.
5. Customization ladder: prompt → RAG → fine-tune/distill → continued pre-training → scratch.
6. Temperature/top-p/top-k/max tokens: randomness and length, never knowledge.
7. Bedrock: Knowledge Bases, Agents, Guardrails, Model Evaluation, Prompt Management, Flows, PT, batch, caching, cross-region.
8. Agentic: agents, tools, memory, MCP, multi-agent patterns, AgentCore (Identity, Policy), Strands, Kiro, Quick.
9. Responsible AI: dimensions, Clarify, Model Cards, A2I, Guardrails, balanced data, legal risks.
10. Security/governance: shared responsibility, IAM, KMS, PrivateLink, Macie, CloudTrail, Config, Inspector, Artifact, Trusted Advisor, Scoping Matrix scopes 1–5.

> Read every stem for the **keyword**, eliminate what violates the requirement, pick the **most managed, lowest-effort** option that still meets it, and answer every item.
