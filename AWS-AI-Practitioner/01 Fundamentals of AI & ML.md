---
tags: [aif-c01, domain1]
---
# 01 Fundamentals of AI & ML (20%)
Back: [[00 Home]] · Services: [[06 AWS AI Services Map]] · Traps: [[07 Anti-Patterns & Distractors]] · Next: [[02 Fundamentals of Generative AI]]

**What this domain tests:** whether you speak the vocabulary of AI/ML well enough to place a business problem in the right box. Is this AI, ML, deep learning, GenAI or agentic AI? Is the data labeled? Is the problem classification, regression or clustering? Does it need a prediction at all? Which managed AWS service already does it? Which stage of the ML lifecycle is the stem describing, and which metric proves it works? Three task statements, about 10 scored items:
- **1.1 Basic AI concepts and terminologies**: the AI ⊃ ML ⊃ DL ⊃ GenAI hierarchy, agentic AI, inference types, data types, learning types.
- **1.2 Practical use cases for AI**: when AI adds value, when it doesn't, regression vs classification vs clustering, real-world applications, the managed AI services, traditional ML vs FMs.
- **1.3 The AI/ML development lifecycle**: pipeline stages, FM sources, ways to serve a model, AWS services per stage, MLOps, model and business metrics.

> [!info] The D1 reasoning recipe
> 1. **What is the output?** A number → regression. A category → classification. Groups with no labels → clustering. New content → GenAI. Actions in the world → agentic AI.
> 2. **Is there labeled data?** Yes → supervised. No → unsupervised. Reward signal → reinforcement learning.
> 3. **Does a managed AI service already do this?** If so, it beats building a model in SageMaker AI.
> 4. **Does the business actually need a prediction?** If the rule is fixed and the outcome must be exact, use plain code, not ML.

---

## 1.1 Basic AI Concepts and Terminologies
> Guide: *define basic AI terms; compare AI, ML, GenAI, deep learning and agentic AI; describe inference types, data types and learning types.*

### Core vocabulary
| Term | Plain definition | Exam cue |
|---|---|---|
| **Artificial intelligence (AI)** | Any technique that lets machines mimic human intelligence (reasoning, perception, language, decisions) | The umbrella term |
| **Machine learning (ML)** | A subset of AI where systems **learn patterns from data** instead of following hand-written rules | "Learns from historical data" |
| **Deep learning (DL)** | A subset of ML using **multi-layer neural networks**; excels on unstructured data (images, audio, text) | "Neural network with many layers", needs lots of data and GPUs |
| **Neural network** | Layers of connected nodes (neurons) with weights adjusted during training | Input layer → hidden layers → output layer |
| **Computer vision (CV)** | AI that interprets images and video: classification, object detection, segmentation, face analysis | Rekognition, Textract |
| **Natural language processing (NLP)** | AI that understands and generates human language: sentiment, entities, translation, summarization | Comprehend, Translate, Transcribe, Lex |
| **Model** | The trained artifact (learned parameters) that maps inputs to outputs | What you deploy |
| **Algorithm** | The procedure used to learn the model from data (e.g. linear regression, XGBoost, k-means) | Algorithm + data → model |
| **Training** | Feeding data to an algorithm so the model learns its parameters | Compute-heavy, done before use |
| **Inference** | Using the trained model to make predictions on new data | What happens in production |
| **Bias** | (1) Systematic error from wrong assumptions (underfitting); (2) unfair skew against groups, usually from data | Read the context: statistical vs fairness |
| **Fairness** | Model outcomes don't systematically disadvantage demographic groups | Measured with SageMaker Clarify |
| **Fit** | How well the model captures the pattern: **underfit** (too simple), **good fit**, **overfit** (memorizes training data) | See the table below |
| **Large language model (LLM)** | A very large transformer model trained on huge text corpora to predict the next token | Claude, Nova, Llama, Titan Text |
| **Generative AI (GenAI)** | AI that **creates new content** (text, images, audio, video, code) | Built on foundation models |
| **Agentic AI** | AI systems that **plan and take actions** toward a goal, calling tools/APIs, keeping memory, iterating autonomously | "Autonomously completes multi-step tasks" |

### How they nest
```mermaid
flowchart LR
  AI[AI: machines mimicking intelligence] --> ML[ML: learn from data]
  ML --> DL[Deep learning: multi-layer neural nets]
  DL --> GEN[GenAI: foundation models create content]
  GEN --> AG[Agentic AI: FMs + tools + memory + planning take actions]
```
- **AI vs ML:** a rules engine (if amount > $10k then flag) is AI-ish automation but **not ML**: nothing is learned from data.
- **ML vs DL:** classic ML (decision trees, XGBoost, linear regression) works well on **tabular** data with engineered features; DL learns features itself from **unstructured** data.
- **DL vs GenAI:** traditional DL is mostly **discriminative** (classify, detect, predict); GenAI is **generative** (produce new content) and uses huge pre-trained foundation models.
- **GenAI vs agentic AI:** a GenAI chatbot answers; an agent **decides what to do next**, calls tools, observes the results and loops until the goal is met.

### Fit: underfitting vs overfitting
| | Underfitting | Good fit | Overfitting |
|---|---|---|---|
| Training error | High | Low | Very low |
| Test/validation error | High | Low | **High** |
| Cause | Model too simple, too few features, too little training | Balanced | Model too complex, too little/too narrow data, trained too long |
| Bias / variance | **High bias**, low variance | Balanced | Low bias, **high variance** |
| Fix | More features, more complex model, train longer | — | More (diverse) data, regularization, early stopping, simpler model, data augmentation |

🎯 Exam signal: "performs well on training data but poorly on new data" → **overfitting**. "Performs poorly on both" → **underfitting**.

### Types of inferencing
| Type | How it works | Use when | SageMaker AI option |
|---|---|---|---|
| **Real-time** | Persistent endpoint, low-latency response per request | Interactive apps needing milliseconds-to-seconds answers, steady traffic | Real-time inference endpoint |
| **Serverless** | Endpoint scales to zero, pay per use; may have **cold starts** | Intermittent/unpredictable traffic, can tolerate cold starts | Serverless Inference |
| **Asynchronous** | Requests queued, processed, result written to S3; notification when done | **Large payloads** (up to GBs) or **long processing** (minutes), near-real-time is fine | Asynchronous Inference |
| **Batch** | Offline processing of a whole dataset, no persistent endpoint | Scoring large datasets periodically, no latency need | Batch Transform |

🎯 Exam signal: "nightly score of 10 million records" → **batch**. "Large video files, results within minutes" → **asynchronous**. "Spiky, infrequent traffic, minimize cost" → **serverless**. "Fraud check during checkout" → **real-time**.

### Types of data
| Data type | Description | Example |
|---|---|---|
| **Labeled** | Each record has the correct answer (target) | Emails tagged spam/not spam |
| **Unlabeled** | No target value | Raw customer transaction logs |
| **Tabular** | Rows and columns | CSV of customers, a database table |
| **Time-series** | Values ordered by time, with sequence and seasonality | Daily sales, sensor readings, stock prices |
| **Image** | Pixels | Product photos, X-rays |
| **Text** | Words, sentences, documents | Reviews, support tickets |
| **Structured** | Fixed schema, fits tables | Relational DB, spreadsheets |
| **Semi-structured** | Self-describing but flexible | JSON, XML, logs |
| **Unstructured** | No predefined schema | Images, audio, video, free text, PDFs |

### Types of learning
| Learning type | Data | Goal | Examples |
|---|---|---|---|
| **Supervised** | **Labeled** | Predict a known target | Classification (spam, fraud yes/no), regression (house price) |
| **Unsupervised** | **Unlabeled** | Find structure | Clustering (customer segments), anomaly detection, dimensionality reduction |
| **Semi-supervised** | Few labels + many unlabeled | Stretch scarce labels | Label 5% of images, infer the rest |
| **Self-supervised** | Labels generated from the data itself | Pre-train FMs | Predict the next word / masked word (how LLMs pre-train) |
| **Reinforcement learning (RL)** | **Rewards** from interacting with an environment | Learn a policy that maximizes cumulative reward | Robotics, game playing, AWS DeepRacer, RLHF for LLMs |

> [!warning] Trap
> "The company has no labeled data and wants to group customers by behavior" → **unsupervised clustering**, not classification. Classification needs labels. Also: RLHF is reinforcement learning *from human feedback*. It's a fine-tuning method for FMs, not the same thing as plain supervised learning.

---

## 1.2 Practical Use Cases for AI
> Guide: *recognize where AI/ML adds value and where it doesn't; select regression, classification or clustering; identify real-world applications; explain the managed AWS AI services; decide when traditional ML or FMs fit.*

### Where AI/ML adds value
- **Assist human decision-making**: surface risk scores, recommendations or summaries so humans decide faster and better.
- **Scalability**: handle volumes no team could (millions of images, documents, calls).
- **Automation**: remove repetitive manual work (data entry from forms, call transcription, ticket routing).
- Also: **patterns too complex for rules** (fraud, churn), **personalization** at scale, **24/7 availability**.

### When AI/ML is NOT appropriate
| Situation | Why not | Better choice |
|---|---|---|
| A **specific, exact outcome** is required (tax calculation, interest formula) | ML gives **probabilistic predictions**, not guaranteed answers | Deterministic code / rules |
| **Cost outweighs benefit** (small volume, low value per decision) | Data collection, training, hosting and monitoring cost more than the gain | Manual process or rules |
| **No (or poor) data** | Models learn only what data shows | Collect data first |
| Strict **explainability** demands that the model can't meet | Some regulations require clear reasons | Interpretable model or rules |
| The problem is **simple and stable** | Rules are cheaper and transparent | Rules engine |

🎯 Exam signal: "must always produce the exact same, calculable result" → **not ML**.

### Choosing the technique
| Technique | Output | Supervised? | Business examples |
|---|---|---|---|
| **Regression** | A **continuous number** | Yes | House price, demand forecast, delivery time, customer lifetime value |
| **Binary classification** | One of **two** classes | Yes | Fraud / not fraud, churn / stay, spam / ham |
| **Multi-class classification** | One of **several** classes | Yes | Ticket category, product type, sentiment (pos/neutral/neg) |
| **Clustering** | **Groups** of similar items | No | Customer segmentation, grouping documents |
| **Anomaly detection** | Outliers | Usually no | Unusual transactions, equipment faults |
| **Forecasting** (time-series) | Future values over time | Yes (history as labels) | Sales next quarter, energy usage |
| **Recommendation** | Ranked items for a user | Usually yes | "Customers also bought" |

> [!warning] Trap
> "Predict whether a customer will churn" is **classification** (yes/no), even though the word "predict" appears. "Predict *how much* a customer will spend" is **regression**. Look at the shape of the output, not the verb.

### Real-world AI applications → AWS service
| Application | What it does | AWS managed option |
|---|---|---|
| **Computer vision** | Detect objects, faces, labels, unsafe content in images/video | **Amazon Rekognition** |
| Document processing | Extract text, forms, tables from scans | **Amazon Textract** |
| **NLP** | Sentiment, entities, key phrases, language, PII in text | **Amazon Comprehend** |
| **Speech recognition** | Speech → text | **Amazon Transcribe** |
| Text-to-speech | Text → lifelike speech | **Amazon Polly** |
| Translation | Text in one language → another | **Amazon Translate** |
| Conversational interfaces | Chatbots/voicebots with intents and slots | **Amazon Lex** |
| **Recommendation systems** | Personalized recommendations | **Amazon Personalize** |
| **Fraud detection** | Score transactions | Custom model in **SageMaker AI** (⚠️ Amazon Fraud Detector is not in the v1.2 in-scope list) |
| **Forecasting** | Time-series prediction | SageMaker AI (incl. Canvas) (⚠️ Name note: Amazon Forecast is closed to new customers and isn't in the in-scope list) |
| **Knowledge bases** | Answer questions from company documents | **Amazon Bedrock Knowledge Bases** (RAG) |
| **Agentic AI** | Complete multi-step tasks using tools | **Amazon Bedrock Agents / AgentCore**, Strands Agents |

### Capabilities of the managed AI/ML services
| Service | Input → output | Key features to remember |
|---|---|---|
| **Amazon SageMaker AI** | Your data → your own model | Full ML platform: build, train, tune, deploy, monitor; for **custom** models when no pre-built service fits |
| **Amazon Transcribe** | Audio → text | Speaker identification (diarization), custom vocabulary, PII redaction, Transcribe Call Analytics, Transcribe Medical |
| **Amazon Translate** | Text → text in another language | Real-time and batch, custom terminology, formality settings |
| **Amazon Comprehend** | Text → insights | Sentiment, entities, key phrases, language detection, PII detection, topic modeling, custom classification/entities; Comprehend Medical |
| **Amazon Lex** | Voice/text → intent + slots → conversation | Same tech as Alexa; builds chatbots and IVR, integrates with Lambda and Amazon Connect |
| **Amazon Polly** | Text → speech | Neural voices, **SSML** for pronunciation/pauses, lexicons, speech marks |
| **Amazon Rekognition** | Images/video → labels, faces, text, moderation | Face comparison, celebrity recognition, content moderation, Custom Labels, PPE detection |
| **Amazon Textract** | Scanned docs → text + structure | Forms (key-value pairs), tables, queries, AnalyzeExpense, AnalyzeID |
| **Amazon Personalize** | Interaction data → recommendations | Real-time personalization, same tech as Amazon.com |

🎯 Exam signal: chained pipelines are common. "Transcribe customer calls, translate them to English, detect sentiment" → **Transcribe → Translate → Comprehend**. "Answer a phone call with a natural voice" → **Lex** (understanding) + **Polly** (voice).

### Traditional ML vs foundation models
| Factor | Choose **traditional ML** when… | Choose an **FM** when… |
|---|---|---|
| **Regulatory / explainability** | You must explain each decision (credit denial, insurance pricing) → interpretable model (linear, tree) | Explanations at the individual-decision level aren't required |
| Task type | Narrow, well-defined prediction on **tabular** data (churn, price, fraud score) | Open-ended language, images, summarization, generation, conversation |
| **Operational constraints** | Low latency, low cost per prediction, small footprint, edge devices | You can accept higher per-call cost and latency for flexibility |
| Data | You have labeled historical data for that exact task | Little task-specific data; the FM's general knowledge plus prompting/RAG is enough |
| Output | Must be consistent and deterministic | Variation is acceptable (nondeterminism) |
| Speed to value | You have time to collect data and train | You need a working prototype in days (call an API) |

> [!warning] Trap
> "Use an LLM for everything" is a classic distractor. Predicting a loan default from 20 tabular columns, with a regulator who wants reasons, is a **traditional, explainable ML model**, not a foundation model.

---

## 1.3 The AI/ML Development Lifecycle
> Guide: *describe and differentiate the components of an ML pipeline; FM sources; ways to use a model in production; AWS services per stage; MLOps fundamentals; model and business metrics.*

### The ML pipeline
```mermaid
flowchart LR
  A[Business goal] --> B[Data collection]
  B --> C[Data preparation / EDA]
  C --> D[Feature engineering]
  D --> E[Model training]
  E --> F[Tuning & evaluation]
  F --> G[Deployment]
  G --> H[Monitoring]
  H -- drift / new data --> B
```
| Stage | What happens | AWS services and features |
|---|---|---|
| **Business goal / problem framing** | Define the problem, success metric, ML vs not ML | — |
| **Data collection** | Gather and store raw data, label it | S3, AWS Glue, Lake Formation, Data Exchange; **SageMaker Ground Truth** (human labeling) |
| **Data preparation & EDA** | Clean, transform, explore, find missing values and skew | **SageMaker Data Wrangler**, AWS Glue DataBrew, Amazon EMR, SageMaker Studio notebooks |
| **Feature engineering** | Create and select useful inputs | Data Wrangler; **SageMaker Feature Store** (share and reuse features, online + offline) |
| **Training** | Fit the algorithm to data | SageMaker AI training jobs, built-in algorithms, JumpStart; **SageMaker Canvas** (no-code) |
| **Tuning & evaluation** | Optimize hyperparameters, compare on a validation/test set, check bias | SageMaker Automatic Model Tuning; **SageMaker Clarify** (bias + explainability); SageMaker Experiments |
| **Deployment** | Serve predictions | SageMaker AI endpoints (real-time, serverless, async) and Batch Transform; **Model Registry** (version and approve models) |
| **Monitoring** | Detect data drift, model quality decay, bias drift | **SageMaker Model Monitor**, Clarify, CloudWatch |
| **Orchestration (MLOps)** | Automate and repeat the whole flow | **SageMaker Pipelines**, Model Registry |

Splits to remember: **training set** (learn), **validation set** (tune and pick a model), **test set** (final unbiased check on unseen data).

### SageMaker AI features: one-line identities
| Feature | Remember it as |
|---|---|
| **SageMaker Studio** | The web IDE for the whole ML workflow |
| **SageMaker Canvas** | **No-code** ML for business analysts (point and click); can also use ready-made and FM models |
| **SageMaker JumpStart** | Hub of **pre-trained models** (incl. open FMs) and solution templates; deploy or fine-tune in a few clicks |
| **SageMaker Ground Truth** | **Data labeling** with human workers (Mechanical Turk, private, vendor), active learning; Ground Truth Plus is fully managed |
| **SageMaker Data Wrangler** | Visual **data preparation** and feature engineering |
| **SageMaker Feature Store** | Central repository to **store, share and reuse features** |
| **SageMaker Clarify** | **Bias detection** (pre- and post-training) and **explainability** (feature importance via SHAP) |
| **SageMaker Model Monitor** | **Drift** and quality monitoring of deployed models |
| **SageMaker Pipelines** | **CI/CD for ML**: orchestrated, repeatable workflows |
| **SageMaker Model Registry** | Catalog of model **versions** with approval status |
| **SageMaker Model Cards** | **Documentation** of intended use, risks, training details (governance, see [[05 Security, Compliance & Governance]]) |
| **SageMaker Experiments** | Track runs, parameters and metrics |

### Sources of FM models
| Source | Description | Trade-off |
|---|---|---|
| **Proprietary FMs via managed API** | Anthropic Claude, Amazon Nova, etc. on Amazon Bedrock | Fastest, no infrastructure; less control over weights |
| **Open-source / open-weight pre-trained models** | Llama, Mistral, etc. via Bedrock, JumpStart or Hugging Face | More control, can self-host and fine-tune; you manage more |
| **Customize a pre-trained model** | Fine-tune or continue pre-training on your data | Better domain fit; cost of data and training |
| **Train a custom model from scratch** | Your own architecture and data | Maximum control; **highest** cost, data and expertise |

### Ways to use a model in production
| Method | You manage | Examples |
|---|---|---|
| **Managed API service** (serverless) | Only the API calls and your app | **Amazon Bedrock** (`InvokeModel` / `Converse`), the AI services (Comprehend, Rekognition…) |
| **Managed hosting** | Choice of instance and endpoint config | **SageMaker AI endpoints**, JumpStart deployments |
| **Self-hosted API** | Everything: instances, containers, scaling, patching | Model on **EC2**, **ECS/EKS** containers |

🎯 Exam signal: "least operational overhead" → **managed API** (Bedrock or an AI service). "Full control over the model and infrastructure" → **self-hosted** on EC2/EKS or SageMaker AI.

### AWS services across the pipeline (guide examples)
- **Amazon Bedrock**: serverless access to FMs for the build, customize and deploy stages of GenAI apps.
- **SageMaker AI**: the end-to-end platform for traditional ML and custom FMs.
- **Amazon Quick**: AI-powered business intelligence and agentic workspace for business users (dashboards, natural-language questions over company data, research and automation). ⚠️ Name note: it brings together what older material calls QuickSight and Amazon Q Business; check the official page for current capabilities.
- **Kiro**: AWS's agentic AI IDE and CLI for **spec-driven development**: it turns a prompt into requirements, design and tasks, then writes and tests code. ⚠️ Name note: older material uses Amazon Q Developer for the AI coding assistant role.

### MLOps fundamentals
MLOps = DevOps practices applied to ML: make models **repeatable, reliable and maintainable** in production.
| Concept | Meaning | AWS feature |
|---|---|---|
| **Experimentation** | Track runs, compare models and parameters | SageMaker Experiments, Studio |
| **Repeatable processes** | Automated, versioned pipelines instead of manual notebooks | SageMaker Pipelines |
| **Scalable systems** | Infrastructure that grows with data and traffic | Managed training and endpoints, autoscaling |
| **Managing technical debt** | Avoid fragile glue code, undocumented data dependencies, untracked models | Feature Store, Model Registry, versioning |
| **Production readiness** | Testing, approval gates, rollback, security | Model Registry approvals, CI/CD |
| **Model monitoring** | Detect **data drift** (inputs change) and **concept drift** (relationship changes) | SageMaker Model Monitor, CloudWatch |
| **Model re-training** | Retrain on fresh data when performance drops, ideally automatically | Pipelines triggered by Model Monitor alerts |

> [!warning] Trap
> A model that was accurate at launch and degrades months later, with no code change, is **drift**. The fix is **monitoring + re-training**, not a bigger model.

### Model performance metrics
**Classification: the confusion matrix**
| | Predicted positive | Predicted negative |
|---|---|---|
| **Actually positive** | True positive (TP) | False negative (FN) — *missed* |
| **Actually negative** | False positive (FP) — *false alarm* | True negative (TN) |

| Metric | Formula (concept) | Optimize it when… |
|---|---|---|
| **Accuracy** | (TP + TN) / all | Classes are **balanced** and errors cost the same. Misleading on imbalanced data (99% "not fraud" ≠ good model) |
| **Precision** | TP / (TP + FP): "of what I flagged, how much was right?" | **False positives are costly** (spam filter hiding real mail, wrongly blocking a customer) |
| **Recall** (sensitivity) | TP / (TP + FN): "of all real positives, how many did I catch?" | **False negatives are costly** (missed fraud, missed cancer diagnosis) |
| **F1 score** | Harmonic mean of precision and recall | You need a **balance**, especially on **imbalanced** data |
| **Specificity** | TN / (TN + FP) | Correctly clearing negatives matters |
| **AUC-ROC** | Area under the ROC curve (0.5 = random, 1.0 = perfect); threshold-independent | Comparing classifiers across thresholds |

**Regression metrics**
| Metric | Meaning |
|---|---|
| **MAE** (mean absolute error) | Average size of the error, in the target's units; robust to outliers |
| **RMSE** (root mean squared error) | Penalizes **large errors** more; same units as the target |
| **MSE** | RMSE before the square root |
| **R²** (coefficient of determination) | Share of variance explained (closer to 1 = better) |

### Business metrics
| Metric | Question it answers |
|---|---|
| **Cost per user / per inference** | What does each prediction or user cost to serve? |
| **Development costs** | What did data, training, people and infrastructure cost to build it? |
| **Customer feedback / satisfaction** | Do users like it (CSAT, NPS, thumbs up/down)? |
| **ROI** | Does the business gain exceed the total cost? |
| Others | Time saved, error reduction, conversion uplift, revenue impact |

🎯 Exam signal: "the model has 95% accuracy but the project is being questioned" → the answer is usually a **business metric** (ROI, cost per user, customer feedback). Technical accuracy alone doesn't prove business value.

### Worked mini-example: loan default model
| Step | Decision | Why |
|---|---|---|
| Frame | Binary classification (default yes/no), supervised | Labeled history of repaid/defaulted loans |
| Model type | Traditional, interpretable ML (e.g. gradient-boosted trees + Clarify explanations) | Tabular data; regulator wants reasons |
| Label | Historical outcomes already labeled | No Ground Truth needed |
| Prepare | Data Wrangler, Feature Store | Reusable features |
| Evaluate | **Recall** on defaults (missing a default is expensive) + F1; Clarify for bias across groups | Imbalanced data, fairness requirement |
| Deploy | Real-time endpoint for in-app decisions; batch transform for portfolio re-scoring | Two latency needs |
| Operate | Model Monitor for drift, Pipelines for re-training, Model Registry for approvals, Model Cards for documentation | MLOps + governance |
