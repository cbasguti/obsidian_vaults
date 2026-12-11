---
tags: [aif-c01, cheat-sheet]
---
# 08 Cheat Sheet: Traps & Rapid-Fire
Back: [[00 Home]] · Full review: [[13 Premium Cheat Sheet]] · Traps in depth: [[07 Anti-Patterns & Distractors]] · Practice: [[10 Practice Exam]]

> **Exam facts (guide v1.2, 29 Oct 2026):** 65 items (**50 scored + 15 unscored**, not identified) · multiple choice (1 of 4) + multiple response (2+ of 5+, no partial credit) · no penalty for guessing → never leave a blank · **90 min** (≈ 1:23 per item; ESL +30 min if requested before booking) · pass = **700 scaled on 100–1,000**, compensatory (total only) · **$100** · Pearson VUE online or test centre · no prerequisites · valid **3 years** · retake after **14 days** · 50% voucher for your next AWS exam after passing
>
> **Weights:** D1 20 · D2 24 · **D3 28** · D4 14 · D5 14 → ≈ scored items D3 14 · D2 12 · D1 10 · D4 7 · D5 7

| Trap | Truth |
|---|---|
| **D1 · AI & ML fundamentals** ([[01 Fundamentals of AI & ML]]) | |
| AI = ML = deep learning = GenAI | Nested: AI ⊃ ML ⊃ deep learning ⊃ GenAI (FMs/LLMs). Agentic AI = systems that plan and act with tools, usually on top of FMs |
| Labeled data → unsupervised | Labels → **supervised** (classification = category, regression = number). No labels → **unsupervised** (clustering, anomaly detection, dimensionality reduction). Reward signal → **reinforcement learning** |
| Predict a house price → classification | Number → **regression**. Category (spam/not, churn yes/no) → classification. Group customers with no labels → clustering |
| Real-time endpoint for a nightly job | Nightly, large dataset, no latency need → **batch transform**. Intermittent traffic, tolerate cold start → **serverless**. Large payload/long processing, queue → **asynchronous**. Low latency, steady → **real-time** |
| Always use ML | Not when you need an **exact, deterministic** result, cost > benefit, or there's no good data |
| Accuracy for fraud | Imbalanced data → **recall / F1 / AUC**. Precision when false positives hurt |
| Overfitting = bad on training data | Overfitting = great on training, poor on new data (high **variance**). Underfitting = poor on both (high **bias**) |
| Build a pipeline step by hand | SageMaker AI: **Ground Truth** label · **Data Wrangler** prep · **Feature Store** features · **Canvas** no-code · **JumpStart** pre-trained/FMs · **Pipelines** MLOps · **Model Registry** versions · **Model Monitor** drift · **Clarify** bias/explainability |
| MLOps = deploy once | Experimentation, repeatable processes, scalable systems, monitoring for drift, **retraining**, managing technical debt |
| **D2 · GenAI fundamentals** ([[02 Fundamentals of Generative AI]]) | |
| Tokens = words | Tokens are sub-word units. Pricing is **per input + output token**; output tokens usually cost more |
| Embeddings are compressed text | Embeddings = numeric **vectors** capturing meaning; similar meaning → close vectors → semantic search |
| Diffusion models write text | Diffusion → **images** (noise → image). Transformers → text (and multimodal). Multimodal = several input/output types |
| GenAI is deterministic | Nondeterministic, can **hallucinate**, hard to interpret. Strengths: adaptable, conversational, generates content |
| FM lifecycle starts with deployment | Data selection → model selection → pre-training → fine-tuning → evaluation → deployment → feedback |
| MCP is an AWS service | **Model Context Protocol** = open standard to connect agents to tools and data |
| Context engineering = prompt wording | Selecting and managing *everything* in the context window: instructions, retrieved docs, memory, tool results, history |
| Bedrock = SageMaker AI | **Bedrock**: serverless API to FMs + KBs, Agents, Guardrails, eval. **SageMaker AI**: build/train/deploy your own models. **JumpStart**: hub of pre-trained models you deploy in SageMaker AI |
| Strands = AgentCore | **Strands Agents** = open-source SDK to build agents. **AgentCore** = run, secure, observe agents at scale (Runtime, Memory, Gateway, Identity, Policy, Observability, Code Interpreter, Browser) |
| Kiro / Amazon Quick are Bedrock features | **Kiro** = agentic IDE for developers. **Amazon Quick** = agentic workspace for business users (BI, research, automation) |
| Provisioned Throughput is always cheaper | Only at steady, high volume (and required for Bedrock custom models). On-demand for variable traffic. **Batch** inference for large offline jobs at a discount |
| **D3 · Applications of FMs** ([[03 Applications of Foundation Models]]) | |
| Biggest model is best | Choose by cost, latency, modality, languages, context length, customization, size, prompt caching support |
| Higher temperature = more accurate | Temperature = randomness. Low → consistent/factual. High → creative. Top-p/top-k narrow the token choices. Max tokens caps length |
| Fine-tune to add new facts | **RAG** for current/private facts (Bedrock **Knowledge Bases**); fine-tune for style/task behaviour |
| Vector DB = DynamoDB | Vector stores on the guide: **OpenSearch Service**, **Aurora** / **RDS for PostgreSQL** (pgvector), **Neptune** |
| Customization is free | Cost ladder: prompting < RAG < fine-tuning < continued pre-training < pre-training. **Distillation** → smaller, cheaper model |
| Agents = RAG | Agents plan, call tools/APIs, act over multiple steps (Bedrock Agents, AgentCore) |
| Few-shot = fine-tuning | Few-shot = examples **in the prompt** (in-context learning, no weights changed) |
| Chain-of-thought for simple lookup | CoT ("think step by step") for multi-step reasoning |
| Negative prompt = rude prompt | Negative prompt = tells the model what **not** to include |
| Prompt injection = jailbreaking | Injection = malicious instructions hidden in input/data. Jailbreak = tricking the model past its safety rules. Hijacking = redirecting the task. Poisoning = corrupted training data. Exposure = leaking sensitive data |
| Prompts live in code | **Bedrock Prompt Management**: versioned templates with variables, test and compare |
| Fine-tuning needs unlabeled text | Fine-tuning (instruction tuning) = **labeled** prompt–completion pairs. Continued pre-training = **unlabeled** domain text |
| RLHF = reinforcement learning from the environment | RLHF = humans rank outputs → reward model → aligns the FM with preferences |
| BLEU for summaries | **ROUGE** summaries · **BLEU** translation · **BERTScore** semantic similarity · **LLM-as-a-judge** scalable open-ended grading · human eval for nuance |
| Model metrics prove business value | Business: task completion, user satisfaction, cost per interaction, conversion, ROI, productivity |
| **D4 · Responsible AI** ([[04 Guidelines for Responsible AI]]) | |
| Guardrails fixes biased training data | Bias in data → balanced, representative, curated datasets; detect with **SageMaker Clarify**, subgroup analysis, human audits |
| Transparent = explainable | Transparent = disclosed how it's built/used (Model Cards, AI Service Cards). Explainable = why this output (SHAP, Clarify) |
| Black-box is never acceptable | Trade-off: performance vs interpretability. Regulated, decision-explaining use cases → interpretable model or explainability tools |
| Human review everything | **Amazon A2I** routes low-confidence/sampled predictions to humans |
| Legal risk = only privacy | IP infringement, biased outputs, hallucinations, loss of customer trust, end-user risk |
| Sustainability is out of scope | Responsible model selection includes environmental impact (smaller/efficient models, managed infra) |
| **D5 · Security, compliance, governance** ([[05 Security, Compliance & Governance]]) | |
| Bedrock trains on your prompts | Not used to train base models or shared with providers; fine-tunes are private copies |
| Traffic to Bedrock must cross the internet | **PrivateLink** (VPC interface endpoints) keeps it private |
| Macie scans for vulnerabilities | **Macie** = PII/sensitive data in S3. **Inspector** = vulnerabilities (EC2, ECR, Lambda) |
| CloudWatch = audit trail | **CloudTrail** = who called which API. **CloudWatch** = metrics/logs/alarms (incl. Bedrock invocation logs). **Config** = resource configuration history + compliance rules |
| Artifact = scanning tool | **Artifact** = download AWS compliance reports (SOC, ISO, PCI) and agreements |
| Trusted Advisor = auditor | Best-practice checks: cost, performance, security, fault tolerance, service limits |
| KMS = passwords | **KMS** = encryption keys. **Secrets Manager** = credentials/API keys with rotation |
| Agents use shared credentials | **AgentCore Identity** = agent identity and access to tools/services on behalf of users; **Policy in AgentCore** = rules on what agents may do |
| Hallucinations can't be reduced | RAG grounding, Guardrails contextual grounding check, output validation, confidence scoring, human review |
| Scoping Matrix = cost model | **GenAI Security Scoping Matrix**: 1 consumer app · 2 enterprise app · 3 pre-trained model · 4 fine-tuned model · 5 self-trained model. Higher scope = more you own |
| Data residency is automatic | Choose Regions deliberately; know where cross-region inference may route; define retention and lifecycle |

## Rapid-fire: stem → service
| Stem says | Pick |
|---|---|
| Speech → text, call transcripts | Transcribe |
| Text → lifelike speech | Polly |
| Translate languages | Translate |
| Chatbot with intents (voice/text) | Lex |
| Sentiment, entities, key phrases, PII in text | Comprehend |
| Text, forms, tables from scanned docs | Textract |
| Faces, objects, content moderation in images/video | Rekognition |
| Product recommendations | Personalize |
| Access many FMs via API, serverless | Bedrock |
| Chat over company docs with citations | Bedrock Knowledge Bases |
| Block topics, filter harmful content, redact PII in GenAI app | Bedrock Guardrails |
| Build/train/deploy custom ML | SageMaker AI |
| No-code ML for business analysts | SageMaker Canvas |
| Pre-trained / open models, one-click deploy | SageMaker JumpStart |
| Bias detection, feature importance | SageMaker Clarify |
| Model drift in production | SageMaker Model Monitor |
| Document a model's intended use, risks | SageMaker Model Cards |
| Human labeling | SageMaker Ground Truth |
| Human review of low-confidence predictions | Amazon A2I |
| Modernize legacy code (.NET, mainframe, VMware) with agents | AWS Transform |
| Amazon's own FMs | Amazon Nova |
| Data catalog / ETL | Glue (DataBrew = no-code prep) · Lake Formation = data lake permissions |
| Cost tracking and alerts | Cost Explorer · Budgets |
