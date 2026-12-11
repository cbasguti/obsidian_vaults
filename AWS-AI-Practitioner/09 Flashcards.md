---
tags: [aif-c01, flashcards]
---
# 09 Flashcards
Back: [[00 Home]] · Review: [[13 Premium Cheat Sheet]] · Traps: [[07 Anti-Patterns & Distractors]]

> [!info] Format
> Spaced Repetition plugin: one card per line, question and answer separated by a double colon.
> Grouped by domain and task statement in guide v1.2 order (1.1–5.2), then one card per in-scope service. Detail in [[13 Premium Cheat Sheet]] and [[06 AWS AI Services Map]]; test yourself in [[10 Practice Exam]].

## Exam format

How many items are on AIF-C01, and how many are scored?::65 items; 50 scored and 15 unscored (not identified)
Which item types does guide v1.2 list?::Multiple choice (1 correct, 3 distractors) and multiple response (2+ correct out of 5+ options)
Is there partial credit on multiple response?::No; you must pick exactly all the correct options
Is there a penalty for guessing?::No; unanswered items are scored as incorrect, so never leave a blank
How long is the AIF-C01 exam?::90 minutes (≈ 1 min 23 s per item); ESL accommodation adds 30 min if requested before booking
What is the AIF-C01 passing score?::Scaled 700 on a 100–1,000 scale
What does "compensatory scoring" mean?::You pass on the overall score; you don't need to pass each domain
What does AIF-C01 cost?::$100 USD (check the official page before booking)
How long is AIF-C01 valid?::3 years
How long must you wait to retake after a fail?::14 days; every attempt is paid
AIF-C01 domain weights D1–D5?::20 · 24 · 28 · 14 · 14
Which domain is heaviest?::D3 Applications of Foundation Models (28%)
Name the five domains.::Fundamentals of AI and ML · Fundamentals of GenAI · Applications of Foundation Models · Guidelines for Responsible AI · Security, Compliance, and Governance for AI Solutions
How much exposure does the target candidate have?::Up to 6 months of AI/ML on AWS; uses AI/ML solutions but doesn't necessarily build them
What AWS knowledge is assumed?::Core services (EC2, S3, Lambda, Bedrock, SageMaker AI), the shared responsibility model, IAM and pricing models
Name four out-of-scope job tasks.::Coding models/algorithms, data or feature engineering, hyperparameter tuning, building ML pipelines (also maths/stats analysis and implementing security/governance frameworks)
What is the latest guide revision covered here?::v1.2 (29 Oct 2026); v1.0 26 Mar 2026, v1.1 30 Apr 2026

## 1.1 Basic AI concepts & terminology

What is artificial intelligence (AI)?::The broad field of building systems that perform tasks that normally need human intelligence
What is machine learning (ML)?::A subset of AI where systems learn patterns from data instead of following explicit rules
What is deep learning?::A subset of ML that uses multi-layer neural networks; excels on unstructured data (images, text, audio)
What is a neural network?::Layers of interconnected nodes (neurons) with weights adjusted during training to map inputs to outputs
What is generative AI?::A subset of deep learning whose models generate new content (text, images, audio, code) from learned patterns
What is agentic AI?::AI systems that plan and take multi-step actions toward a goal, using tools, memory and reasoning with limited human input
Order AI, ML, deep learning, GenAI from broadest to narrowest.::AI ⊃ ML ⊃ deep learning ⊃ GenAI
What is computer vision?::AI that interprets images and video (classification, object detection, segmentation, face analysis)
What is NLP?::Natural language processing: AI that understands and generates human language (sentiment, entities, translation)
What is a model vs an algorithm?::The algorithm is the learning procedure; the model is the trained artifact (learned parameters) it produces
What is training vs inference?::Training learns parameters from data; inference uses the trained model to make predictions on new data
What is an LLM?::Large language model: a transformer-based model trained on huge text corpora to predict and generate text
What does "fit" mean in ML?::How well a model captures the patterns: underfit (too simple), good fit, overfit (memorizes training data)
What is overfitting?::Great on training data, poor on new data (high variance); fix with more/diverse data, regularization, simpler model, early stopping
What is underfitting?::Poor on both training and new data (high bias); fix with a more complex model, more features or longer training
What is bias (statistical sense)?::Error from overly simple assumptions; high bias → underfitting
What is variance?::Sensitivity to small changes in training data; high variance → overfitting
What is fairness in AI?::Outcomes that don't systematically disadvantage individuals or groups (e.g., by demographic)
What is real-time inference?::Synchronous, low-latency predictions from a persistent endpoint for interactive requests
What is batch inference?::Offline predictions over a large dataset at once; no persistent endpoint; cheapest for non-urgent bulk jobs
What is asynchronous inference?::Requests are queued and processed later; suits large payloads (up to GBs) and long processing (minutes); can scale to zero
What is serverless inference?::On-demand endpoint with no instances to manage; pays per use; tolerates cold starts; good for intermittent traffic
Labeled vs unlabeled data?::Labeled data has the target answer attached (needed for supervised learning); unlabeled has none
Structured vs unstructured data?::Structured fits rows/columns (tables); unstructured has no fixed schema (text, images, audio, video)
What is time-series data?::Data points ordered in time (sensor readings, sales per day); used for forecasting
What is tabular data?::Structured rows and columns, like a spreadsheet or database table
What is supervised learning?::Learning from labeled examples to predict a known target (classification, regression)
What is unsupervised learning?::Finding structure in unlabeled data (clustering, dimensionality reduction, anomaly detection)
What is reinforcement learning?::An agent learns by trial and error, maximizing cumulative reward from an environment
What is semi-supervised learning?::Training with a small labeled set plus a large unlabeled set
What is self-supervised learning?::The model creates its own labels from the data (e.g., predict the next token); how FMs are pre-trained

## 1.2 Practical AI use cases

When does AI/ML add value?::Assisting human decisions, scaling a solution, automating repetitive tasks, finding patterns humans can't
When is AI/ML not appropriate?::When a deterministic rule gives the exact required outcome, when costs outweigh benefits, or when there isn't enough quality data
Stem: "the outcome must be exact and always the same". AI?::Usually no; use rules or conventional code, since ML gives predictions (probabilities), not guaranteed outcomes
Predict a continuous number (house price, demand). Technique?::Regression
Predict a category (spam/not spam, churn yes/no). Technique?::Classification
Group customers with no labels. Technique?::Clustering (unsupervised)
Find unusual transactions with no labels. Technique?::Anomaly detection
Binary vs multi-class classification?::Binary has two classes; multi-class has three or more
Example of linear vs logistic regression?::Linear predicts a number; logistic predicts a probability for a class (used for classification)
Fraud detection is usually which ML type?::Classification (supervised) or anomaly detection (unsupervised) if labels are scarce
Forecasting future sales from history is which type?::Time-series forecasting (a regression-style problem)
Product recommendations on AWS?::Amazon Personalize
Name five real-world AI application categories from the guide.::Computer vision, NLP, speech recognition, recommendation systems, fraud detection (also forecasting, knowledge bases, agentic AI)
When prefer a traditional ML model over an FM?::Strict explainability or regulatory needs, narrow structured task, low latency/cost constraints, plenty of labeled data
When prefer an FM over traditional ML?::Broad language/vision tasks, little labeled data, content generation, fast time to market
Why can regulation push toward traditional ML?::Simpler models (e.g., decision trees, linear models) are more interpretable and easier to explain to regulators

## 1.3 AI/ML development lifecycle

Main stages of an ML pipeline?::Business goal → data collection → data preparation/feature engineering → training → evaluation → deployment → monitoring → retraining
What is feature engineering?::Selecting and transforming raw data into input variables (features) that improve model performance
What is a training / validation / test split?::Train fits the model; validation tunes it; test gives an unbiased final estimate on unseen data
What is a hyperparameter?::A setting chosen before training (learning rate, epochs, batch size), not learned from the data
Sources of FMs?::Open-source pre-trained models, proprietary models via API, or training custom models
Two ways to use a model in production?::Managed API service (e.g., Bedrock) or self-hosted endpoint (e.g., SageMaker AI, EC2)
Managed API vs self-hosted trade-off?::Managed: no infrastructure, pay per use, faster; self-hosted: more control/customization, you manage scaling and cost
What is MLOps?::Applying DevOps practices to ML: repeatable, automated, monitored pipelines from experiment to production
Name the MLOps concepts the guide lists.::Experimentation, repeatable processes, scalable systems, managing technical debt, production readiness, model monitoring, model retraining
What is model drift?::Model performance degrades because production data (data drift) or the input–target relationship (concept drift) changes
What triggers retraining?::Detected drift or performance drop from monitoring, new labeled data, or a schedule
What is accuracy?::(TP + TN) / all predictions; misleading on imbalanced data
What is precision?::TP / (TP + FP): of predicted positives, how many were right; use when false positives are costly
What is recall (sensitivity)?::TP / (TP + FN): of actual positives, how many were found; use when false negatives are costly
What is the F1 score?::Harmonic mean of precision and recall; balanced metric for imbalanced classes
What is AUC-ROC?::Area under the ROC curve; how well a classifier separates classes across thresholds (1.0 = perfect, 0.5 = random)
Metrics for regression models?::MAE, MSE, RMSE (error size), R² (variance explained)
What is a confusion matrix?::A table of TP, FP, TN, FN counts comparing predictions with actual labels
Name business metrics for ML from the guide.::Cost per user, development costs, customer feedback, ROI
Cancer screening: precision or recall?::Recall; missing a positive (false negative) is the costly error
Spam filter that must never block real email: precision or recall?::Precision; false positives (good mail flagged) are costly
Which SageMaker AI tool prepares data visually?::SageMaker Data Wrangler
Which SageMaker AI feature stores and shares features?::SageMaker Feature Store
Which SageMaker AI feature labels data with humans?::SageMaker Ground Truth
Which SageMaker AI feature automates pipeline steps (CI/CD for ML)?::SageMaker Pipelines
Which SageMaker AI feature versions and approves models?::SageMaker Model Registry
Which SageMaker AI feature detects drift in production?::SageMaker Model Monitor
Which SageMaker AI feature builds models with no code?::SageMaker Canvas
Which SageMaker AI feature auto-builds models from tabular data?::SageMaker Autopilot (AutoML)
Which SageMaker AI feature tracks experiments?::SageMaker Experiments (MLflow on SageMaker AI is also available)
Which SageMaker AI feature tunes hyperparameters automatically?::SageMaker Automatic Model Tuning
Which tool cleans and normalizes data with no code (outside SageMaker)?::AWS Glue DataBrew

## 2.1 Basic GenAI concepts

What is a token?::A unit of text (word piece) that a model reads and writes; context limits and pricing are counted in tokens
What is chunking?::Splitting documents into smaller pieces before embedding them for retrieval
What is an embedding?::A numeric vector that represents the meaning of text/images so similar items are close together
What is a vector?::An ordered list of numbers; embeddings are vectors compared by similarity (e.g., cosine)
What is a vector database?::A store that indexes embeddings for fast similarity search (semantic search, RAG)
What is a transformer?::A neural network architecture using self-attention to weigh relationships between tokens; basis of LLMs
What is self-attention?::The mechanism that lets each token weigh the relevance of every other token in the input
What is a foundation model (FM)?::A large model pre-trained on broad data that can be adapted to many tasks
What is a multimodal model?::A model that accepts or produces more than one data type (text, image, audio, video)
What is a diffusion model?::A generative model that creates images by learning to remove noise step by step (e.g., Stable Diffusion)
What is a context window?::The maximum number of tokens (input + output) a model can handle in one request
Name GenAI use cases from the guide.::Image/video/audio generation, summarization, AI assistants, translation, code generation, customer service agents, search, recommendations
Stages of the FM lifecycle?::Data selection → model selection → pre-training → fine-tuning → evaluation → deployment → feedback
How are Bedrock on-demand models billed?::Per input and output token (output tokens usually cost more)
How do long prompts affect cost and latency?::More input tokens → higher cost and longer time to first token
What is context engineering?::Deciding what information goes into the model's context (instructions, retrieved data, history, tool results) to get reliable outputs within the window and budget
What is an AI agent?::A system that uses an FM to reason, plan and call tools/APIs to complete multi-step tasks
What is MCP?::Model Context Protocol: an open standard for connecting AI agents/apps to external tools and data sources
Why use MCP?::One standard interface instead of a custom integration per tool; tools become reusable across agents
Name multi-agent system patterns.::Supervisor/orchestrator with sub-agents, sequential (pipeline), parallel, hierarchical, peer-to-peer (swarm)
What is agent memory?::Short-term (current session context) and long-term (persisted facts/preferences across sessions)
What is tool usage (function calling)?::The model chooses a defined tool and its arguments; the application runs it and returns the result
What is workflow orchestration in agentic AI?::Coordinating the sequence of model calls, tools and agents, including branching, retries and hand-offs

## 2.2 GenAI capabilities & limitations

Advantages of GenAI per the guide?::Adaptability, responsiveness, conversational capabilities, content generation
Disadvantages of GenAI per the guide?::Hallucinations, limited interpretability, inaccuracy, nondeterminism
What is a hallucination?::A confident but false or unsupported output
What is nondeterminism?::The same prompt can give different outputs across runs
Main mitigation for hallucinations on company facts?::RAG grounding (plus contextual grounding checks and output validation)
Factors when selecting a GenAI model?::Model type, performance, capabilities, constraints, compliance, cost, latency, model complexity
Name GenAI business metrics from the guide.::Cross-domain performance, ROI, efficiency, conversion rate, average revenue per user, accuracy, customer lifetime value
Does an FM know events after its training cutoff?::No; supply fresh information through RAG or tools
Is GenAI suited to precise calculations or guaranteed outputs?::Not on its own; pair with tools/code or use deterministic systems

## 2.3 AWS infrastructure & technologies for GenAI

What is Amazon Bedrock?::Fully managed, serverless service giving API access to FMs from Amazon and third parties, plus RAG, agents, guardrails and customization
What is SageMaker JumpStart?::An ML hub in SageMaker AI with pre-trained and open models you can deploy and fine-tune on your own endpoints
Bedrock vs SageMaker JumpStart?::Bedrock: serverless API, no infrastructure; JumpStart: you deploy the model on SageMaker instances with more control
What is Amazon Nova?::Amazon's own family of foundation models available in Bedrock (text, multimodal, image and video generation)
What is Amazon Bedrock AgentCore?::Services to deploy and operate AI agents securely at scale (runtime, memory, identity, gateway, tools, observability, policy), with any framework or model
What is Strands Agents?::An open-source AWS SDK for building AI agents with a model-driven approach in a few lines of code
What is Kiro?::An AWS agentic IDE/coding assistant that turns prompts into specs, code and tests (spec-driven development)
What is Amazon Quick?::AWS's agentic workspace for business users: BI dashboards, research, chat agents and automations over company data
What is AWS Transform?::An agentic AI service that modernizes legacy workloads (e.g., .NET, mainframe, VMware) using AI agents
Advantages of AWS GenAI services per the guide?::Accessibility, lower barrier to entry, efficiency, cost-effectiveness, speed to market, meeting business objectives
Benefits of AWS infrastructure for GenAI?::Security, compliance, responsibility (shared model), safety
What is on-demand pricing in Bedrock?::Pay per token with no commitment; best for variable or unpredictable traffic
What is Provisioned Throughput in Bedrock?::Purchased model units for guaranteed throughput, with a commitment; required to run custom (fine-tuned) models
What is Bedrock batch inference?::Submit many prompts as a job (from S3) and get results later, at a lower price than on-demand
What is cross-region inference?::Bedrock routes requests across Regions to increase throughput and resilience during peaks
Cost trade-offs of AWS GenAI services per the guide?::Responsiveness, availability, redundancy, performance, regional coverage, token-based pricing, provisioned throughput, custom models
Why might a model not be available in your Region?::Regional coverage varies by model; check availability or use cross-region inference

## 3.1 Design considerations for FM applications

FM selection criteria per the guide?::Cost, modality, latency, multilingual, model size, complexity, customization, input/output length, prompt caching
What does temperature control?::Randomness; low = focused and deterministic, high = creative and varied
What do top-p and top-k control?::Top-p samples from the smallest token set whose probability sums to p; top-k samples from the k most likely tokens
What does max tokens (response length) control?::The maximum number of output tokens; limits length and cost
What are stop sequences?::Strings that make the model stop generating when produced
Best temperature for factual Q&A or extraction?::Low (close to 0)
Does raising temperature add knowledge?::No; it only changes randomness
What is RAG?::Retrieval Augmented Generation: retrieve relevant documents and add them to the prompt so the model answers from them
RAG business benefits?::Up-to-date, company-specific, cited answers without retraining; fewer hallucinations
Managed RAG in Bedrock?::Amazon Bedrock Knowledge Bases (ingest, chunk, embed, store, retrieve, cite)
RAG steps?::Ingest → chunk → embed → store vectors → embed the query → similarity search → augment prompt → generate
AWS services that can store vectors (per guide)?::Amazon OpenSearch Service, Amazon Aurora, Amazon Neptune, Amazon RDS for PostgreSQL (pgvector)
Vector store for graph-based RAG?::Amazon Neptune (Neptune Analytics)
Customization approaches from cheapest to most expensive?::In-context learning (prompting) → RAG → fine-tuning / distillation → continued pre-training → pre-training from scratch
What is in-context learning?::Giving instructions/examples in the prompt; no model weights change
What is model distillation?::Training a smaller student model on outputs from a larger teacher to get similar accuracy at lower cost and latency
Why is pre-training from scratch rarely right?::It needs huge data, compute, time and money
What do AI agents do for a business?::Automate multi-step tasks such as booking, claims processing, IT support or order handling by calling APIs and tools
What is prompt caching?::Reusing a cached, repeated prompt prefix across requests to reduce cost and latency

## 3.2 Prompt engineering techniques

Elements of a prompt?::Instruction, context, input data, output indicator/format (plus examples)
What is a negative prompt?::Telling the model what to avoid (e.g., in image generation: "no text, no blur")
What is zero-shot prompting?::Asking the task with no examples
What is single-shot (one-shot) prompting?::Giving exactly one example
What is few-shot prompting?::Giving several input–output examples to show the pattern and format
What is chain-of-thought prompting?::Asking the model to reason step by step before answering; improves multi-step reasoning
What is a prompt template?::A reusable prompt with placeholders filled at runtime for consistency
Prompting best practices per the guide?::Be specific and concise, experiment, use guardrails, discovery, use multiple comments, iterate on quality
Output format inconsistent. Technique?::Few-shot examples and/or an explicit format (e.g., JSON) in the instructions
What is prompt injection?::Malicious input that overrides the system's instructions
What is jailbreaking?::Crafting prompts to bypass the model's safety restrictions
What is hijacking (prompt)?::Redirecting the model to perform an attacker's task instead of the intended one
What is prompt exposure / leaking?::Getting the model to reveal its system prompt or sensitive data
What is poisoning?::Injecting malicious or biased data into training or retrieval sources to corrupt outputs
What is Amazon Bedrock Prompt Management?::Create, test, version and share prompts (with variables) and use them by version in applications and flows
Why version prompts?::Reproducibility, safe rollback, comparison of variants, controlled promotion to production

## 3.3 Training & fine-tuning FMs

What is pre-training?::Training an FM from scratch on massive unlabeled data (self-supervised)
What is fine-tuning?::Further training a pre-trained model on a smaller labeled dataset to specialize it
What is continued (continuous) pre-training?::Further self-supervised training on large unlabeled domain data to teach domain vocabulary/knowledge
Fine-tuning vs continued pre-training data?::Fine-tuning: labeled prompt–response pairs; continued pre-training: unlabeled domain text
What is instruction tuning?::Fine-tuning on instruction–response examples so the model follows instructions better
What is domain adaptation?::Adapting a model to a specific field (legal, medical) via fine-tuning or continued pre-training
What is transfer learning?::Reusing knowledge from a model trained on one task as the starting point for another
What is RLHF?::Reinforcement learning from human feedback: humans rank outputs; a reward model trains the FM toward preferred answers
Data preparation factors for fine-tuning per the guide?::Curation, governance, size, labeling, representativeness, RLHF
Where does Bedrock fine-tuning data live?::In Amazon S3 (typically JSONL prompt–completion pairs)
Does Bedrock fine-tuning change the base model for others?::No; it creates a private copy of the model for your account
What's needed to run a custom model in Bedrock?::Provisioned Throughput (or a supported on-demand option for some imported models)
Need a consistent brand voice in outputs. Approach?::Fine-tuning (or few-shot if lighter)
Need answers about documents that change daily. Approach?::RAG, not fine-tuning

## 3.4 Evaluating FM performance

Approaches to evaluate FMs per the guide?::Human-in-the-loop evaluation, benchmark datasets, Amazon Bedrock Model Evaluation
What is Amazon Bedrock Model Evaluation?::Compare models with automatic metrics, human reviewers or LLM-as-a-judge on built-in or custom datasets
What is ROUGE?::Recall-oriented n-gram overlap with a reference; used for summarization
What is BLEU?::Precision-oriented n-gram overlap with a reference; used for machine translation
What is BERTScore?::Semantic similarity between output and reference using embeddings; captures meaning, not exact words
What is LLM-as-a-judge?::Using a model to score outputs against criteria (correctness, helpfulness); scalable but should be checked against humans
What is perplexity?::How well a language model predicts text; lower is better
When are human evaluators needed?::Subjective qualities (tone, helpfulness, brand fit) or high-stakes outputs
What is a benchmark dataset?::A standard, curated test set used to compare models objectively
How do you evaluate a RAG application?::Retrieval quality (relevance, context coverage) and generation quality (faithfulness/groundedness, answer relevance); Bedrock supports RAG evaluation
How do you evaluate an agent?::Task completion rate, correct tool selection, number of steps, errors and cost per task
Business alignment metrics per the guide?::Task completion rate, user satisfaction, cost per interaction (also productivity, user engagement)

## 4.1 Responsible AI development

Features of responsible AI per the guide?::Bias, fairness, inclusivity, robustness, safety, veracity
AWS core dimensions of responsible AI?::Fairness, explainability, privacy & security, safety, controllability, veracity & robustness, governance, transparency
What is veracity?::Producing correct, truthful outputs
What is robustness?::Reliable behaviour under unexpected or adversarial inputs
What is Amazon Bedrock Guardrails?::Configurable safeguards for GenAI apps: denied topics, content filters, word filters, PII redaction, contextual grounding checks, automated reasoning checks
What does a Guardrails contextual grounding check do?::Flags responses not grounded in the source or not relevant to the query (hallucination filter for RAG)
What are Guardrails automated reasoning checks?::Validate responses against formal rules/policies using logic to catch factual errors
Can one guardrail be used across models?::Yes; it works across FMs in Bedrock and via the ApplyGuardrail API even outside Bedrock
Responsible practices for model selection per the guide?::Environmental considerations and sustainability (e.g., pick the smallest model that meets the need)
Legal risks of GenAI per the guide?::IP infringement claims, biased outputs, loss of customer trust, end-user risk, hallucinations
Good dataset characteristics?::Inclusive, diverse, from curated sources, balanced
Effect of bias on demographic groups?::Systematically worse or unfair outcomes for under-represented groups
Tools/methods to detect bias and truthfulness per the guide?::Analyzing label quality, human audits, subgroup analysis
Which AWS tool detects bias in data and models?::Amazon SageMaker Clarify
Which SageMaker AI feature routes low-confidence predictions to humans?::Amazon Augmented AI (A2I)
Dataset under-represents a group. Fix?::Collect or augment more representative, balanced data (not just a guardrail)

## 4.2 Transparent & explainable models

Transparent vs explainable model?::Transparent: you can see how it works internally (e.g., linear model, decision tree); explainable: its outputs can be explained, even post hoc
Why are deep learning models called black boxes?::Millions/billions of parameters make the internal reasoning hard to interpret
Tools for transparency per the guide?::SageMaker Model Cards, Bedrock Model Evaluations, open-source models, data and licensing
What is a SageMaker Model Card?::A document of a model's intended use, training data, evaluation results and risks for governance and audit
What are AWS AI Service Cards?::AWS documentation of intended use cases, limitations and responsible AI design for AWS AI services
Which tool explains feature importance (SHAP)?::SageMaker Clarify
Safety/performance vs transparency trade-off?::More interpretable models are often less accurate; more capable models are harder to explain
Principles of human-centered design for explainable AI?::User-feedback mechanisms and transparency about AI decisions
Regulator asks why a loan was denied. Tool?::SageMaker Clarify feature attributions (and an interpretable model if required)

## 5.1 Securing AI systems

Who is responsible for what in the shared responsibility model?::AWS secures the cloud (infrastructure, managed service); you secure in the cloud (data, IAM, encryption choices, prompts, outputs)
How is access to Bedrock controlled?::IAM roles, policies and permissions (least privilege)
What does AWS KMS do?::Creates and manages encryption keys for data at rest (e.g., S3, Bedrock custom models)
What does Amazon Macie do?::Discovers and protects sensitive data (PII) in Amazon S3 using ML
What does AWS PrivateLink do?::Private connectivity from your VPC to AWS services (e.g., Bedrock) without traversing the internet
What is AgentCore Identity?::Identity and credential management so agents access AWS and third-party services securely on behalf of users
What is Policy in AgentCore?::Deterministic rules that control which tools and actions agents may use, enforced outside the agent's code
Does Bedrock use your prompts to train base models?::No; your data isn't used to train base models or shared with model providers
What is data lineage?::Tracking where data came from and how it was transformed
What is data cataloging?::A searchable inventory of datasets and metadata (e.g., AWS Glue Data Catalog)
How do you document data origins of a model?::Data lineage, data catalog and SageMaker Model Cards; cite sources in RAG answers
Secure data engineering practices per the guide?::Assess data quality, privacy-enhancing technologies, data access control, data integrity
Examples of privacy-enhancing technologies?::Anonymization, masking, tokenization, differential privacy, encryption
Name security considerations for AI systems from the guide.::Application security, threat detection, vulnerability management, infrastructure protection, prompt injection, encryption at rest/in transit, data leakage prevention, output filtering/validation, audit logging, toxicity
How do you prevent data leakage in GenAI apps?::Least privilege, PII redaction (Guardrails), don't put secrets in prompts, filter outputs, Macie on training data
Hallucination detection and grounding methods per the guide?::RAG grounding, output validation, confidence scoring
Where should API keys for an AI app be stored?::AWS Secrets Manager

## 5.2 Governance & compliance

What does AWS Config do?::Records resource configurations and evaluates them against compliance rules over time
What does Amazon Inspector do?::Automated vulnerability scanning of EC2, container images and Lambda
What does AWS Artifact provide?::On-demand access to AWS compliance reports (SOC, ISO, PCI) and agreements
What does AWS CloudTrail do?::Logs API calls (who did what, when) for auditing, including Bedrock API calls
What does AWS Trusted Advisor do?::Checks your account against best practices (cost, security, performance, fault tolerance, service limits)
CloudTrail vs CloudWatch?::CloudTrail: API activity audit log; CloudWatch: metrics, logs, alarms for performance and operations
How do you log Bedrock prompts and responses?::Enable Bedrock model invocation logging to CloudWatch Logs and/or S3
Data governance strategies per the guide?::Data lifecycles, logging, residency, monitoring, observation, retention
What is data residency?::Keeping data stored and processed in a specific geographic location/Region
Governance processes per the guide?::Policies, review cadence, review strategies, frameworks (Generative AI Security Scoping Matrix), transparency standards, team training
What is the Generative AI Security Scoping Matrix?::An AWS framework that classifies GenAI use into 5 scopes by how much you own, to decide security controls
The 5 scopes of the matrix?::1 Consumer app · 2 Enterprise app · 3 Pre-trained model · 4 Fine-tuned model · 5 Self-trained model
Using a public chatbot app is which scope?::Scope 1 (consumer app)
Building an app on Bedrock FMs is which scope?::Scope 3 (pre-trained models)
Fine-tuning a Bedrock model on your data is which scope?::Scope 4 (fine-tuned models)
Training your own model from scratch is which scope?::Scope 5 (self-trained models)
Which tool reviews workloads against the Well-Architected pillars?::AWS Well-Architected Tool (with Machine Learning and Generative AI lenses)

## Services: stem → service

Speech to text (call transcripts, subtitles)?::Amazon Transcribe
Text to lifelike speech?::Amazon Polly
Translate text between languages?::Amazon Translate
Sentiment, entities, key phrases, PII in text?::Amazon Comprehend
Chatbot with voice/text intents and slots?::Amazon Lex
Image and video analysis (objects, faces, moderation)?::Amazon Rekognition
Extract text, forms and tables from scanned documents?::Amazon Textract
Real-time personalized recommendations?::Amazon Personalize
Serverless API access to many FMs, RAG, agents, guardrails?::Amazon Bedrock
Deploy and operate agents securely at scale with any framework?::Amazon Bedrock AgentCore
Amazon's own foundation models?::Amazon Nova
Build, train and deploy custom ML models end to end?::Amazon SageMaker AI
Hub of pre-trained/open models to deploy on SageMaker?::Amazon SageMaker JumpStart
Modernize legacy code/workloads with AI agents?::AWS Transform
Agentic IDE with spec-driven development?::Kiro
Open-source SDK to build agents in code?::Strands Agents
BI dashboards, research and agents for business users?::Amazon Quick
Search, log analytics and vector search engine?::Amazon OpenSearch Service
Data warehouse for analytics (SQL)?::Amazon Redshift
Serverless ETL and data catalog?::AWS Glue
Visual no-code data cleaning?::AWS Glue DataBrew
Centrally govern data lake permissions?::AWS Lake Formation
Big data processing with Spark/Hadoop?::Amazon EMR
Find and subscribe to third-party datasets?::AWS Data Exchange
Set spending limits and alerts?::AWS Budgets
Analyze and visualize past costs?::AWS Cost Explorer
Virtual servers (incl. GPU instances)?::Amazon EC2
Serverless functions triggered by events?::AWS Lambda
Managed container orchestration (AWS-native)?::Amazon ECS
Managed Kubernetes?::Amazon EKS
Relational DB compatible with MySQL/PostgreSQL, also vectors?::Amazon Aurora
Managed relational databases (incl. PostgreSQL with pgvector)?::Amazon RDS
Document database compatible with MongoDB (supports vector search)?::Amazon DocumentDB
Serverless key-value NoSQL DB?::Amazon DynamoDB
In-memory cache (can cache LLM responses, vector search)?::Amazon ElastiCache
Graph database (knowledge graphs, GraphRAG)?::Amazon Neptune
Audit log of API calls?::AWS CloudTrail
Metrics, logs and alarms?::Amazon CloudWatch
Track configuration compliance over time?::AWS Config
Best-practice checks on cost/security/limits?::AWS Trusted Advisor
Review a workload against Well-Architected pillars?::AWS Well-Architected Tool
Content delivery network (low-latency delivery)?::Amazon CloudFront
Isolated private network for resources?::Amazon VPC
Download AWS compliance reports?::AWS Artifact
Users, roles and permissions?::AWS IAM
Vulnerability scanning?::Amazon Inspector
Encryption key management?::AWS KMS
Find PII in S3 buckets?::Amazon Macie
Store and rotate secrets and API keys?::AWS Secrets Manager
Object storage for datasets and models?::Amazon S3
Low-cost long-term archive?::Amazon S3 Glacier
