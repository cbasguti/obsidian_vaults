---
tags: [aif-c01, services]
---
# 06 AWS AI Services Map
Back: [[00 Home]] · Traps: [[07 Anti-Patterns & Distractors]] · Review: [[13 Premium Cheat Sheet]] · Next: [[07 Anti-Patterns & Distractors]]

> [!info] How to use this note
> Every service on the guide v1.2 **in-scope list**, grouped like the guide. Each row gives: what it does in one line · the **stem keywords** that point to it · what it's **commonly confused with** and the difference. Many AIF-C01 items are really "map the keyword to the service" questions. The guide says the list is non-exhaustive and can change.
> Domain detail: [[01 Fundamentals of AI & ML]] · [[02 Fundamentals of Generative AI]] · [[03 Applications of Foundation Models]] · [[04 Guidelines for Responsible AI]] · [[05 Security, Compliance & Governance]]

## Machine Learning & AI
| Service | What it does | Stem keywords → pick it | Confused with |
|---|---|---|---|
| **Amazon Bedrock** | Fully managed, **serverless** access to many **foundation models** (Amazon, Anthropic, Meta, Mistral and others) through one API, plus Knowledge Bases (RAG), Agents, Guardrails, Model Evaluation, Prompt Management, fine-tuning and distillation | "use an FM without managing infrastructure", "generative AI app", "choose among several FMs" | **SageMaker AI**: build/train/host *your own* models with full control. Bedrock = consume and customize FMs, serverless |
| **Amazon Bedrock AgentCore** | Services to **deploy and operate AI agents securely at scale** with any framework or model: Runtime, Memory, Gateway (turn APIs into agent tools, MCP), Identity, Browser, Code Interpreter, Observability, Policy | "run agents in production", "agent memory", "agent observability", "agent built with any framework" | **Bedrock Agents**: a managed, configure-in-console agent feature. **Strands Agents**: an SDK to *write* agents; AgentCore *runs* them |
| **Amazon Nova** | Amazon's own family of FMs (text/multimodal understanding, image and video generation, speech), available in Bedrock | "Amazon's own FM", "cost-effective multimodal FM" | It's a **model family**, not a platform (Bedrock is the platform) |
| **Amazon SageMaker AI** | Fully managed platform to **build, train, tune, deploy and monitor ML models**; includes Studio, Canvas (no-code), Clarify, Model Monitor, Ground Truth, Model Cards, Pipelines, Feature Store, Data Wrangler, A2I integration | "train a custom model", "full control over training", "MLOps", "deploy an endpoint" | **Bedrock** (managed FMs). ⚠️ Name note: formerly "Amazon SageMaker" |
| **Amazon SageMaker JumpStart** | ML **hub** with pre-trained and open-source models (incl. FMs) and solution templates that you deploy to SageMaker endpoints and can fine-tune | "deploy an open-source model with one click into my account", "pre-built ML solutions" | **Bedrock**: serverless API, no instances to manage. JumpStart = models deployed on instances *you* pick and pay for |
| **Amazon Comprehend** | **NLP** on text: sentiment, entities, key phrases, language detection, topic modelling, **PII detection**, custom classification | "sentiment of reviews", "extract entities from text", "classify support tickets" | **Textract** gets text *out of documents*; Comprehend *understands* text you already have |
| **Amazon Textract** | Extracts **printed and handwritten text, forms (key-value pairs) and tables** from scanned documents and images | "scanned invoices", "extract fields from forms", "OCR", "tables from PDFs" | **Rekognition** detects text in scenes/photos; Textract is built for documents |
| **Amazon Rekognition** | **Computer vision** on images and video: objects, scenes, faces (comparison), celebrity recognition, **content moderation**, text in images, custom labels | "detect objects in images", "face verification", "moderate uploaded images/videos" | **Textract** (documents) · Bedrock image models (*generate* images; Rekognition *analyzes* them) |
| **Amazon Transcribe** | **Speech-to-text** (ASR), incl. speaker identification, custom vocabulary, PII redaction, call analytics | "transcribe calls", "subtitles", "speech to text" | **Polly** is the opposite (text-to-speech) |
| **Amazon Polly** | **Text-to-speech**, lifelike voices, SSML | "read text aloud", "voice for an app" | **Transcribe** (speech-to-text) |
| **Amazon Translate** | Neural **machine translation** between languages, custom terminology | "translate product descriptions", "multilingual" | **Comprehend** detects the language but doesn't translate |
| **Amazon Lex** | Build **conversational interfaces** (chatbots, voice bots) with intents, slots, ASR + NLU; integrates with Amazon Connect | "chatbot that books appointments", "IVR voice bot", "intents and slots" | A Bedrock-based assistant handles open-ended generation; Lex = structured intent-based bots |
| **Amazon Personalize** | Managed **recommendation** engine (same tech as Amazon.com) for real-time personalized recommendations | "recommend products", "personalized rankings", "customers who bought…" | Not a clustering or forecasting tool; no ML expertise needed |
| **AWS Transform** | **Agentic AI** service that automates **migration and modernization** (e.g. mainframe, VMware, .NET, legacy code) | "modernize legacy applications with AI agents", "mainframe migration" | **Kiro** (general software development with AI) |

## Developer Tools
| Service | What it does | Stem keywords → pick it | Confused with |
|---|---|---|---|
| **Kiro** | **Agentic AI IDE and CLI** that turns prompts into specs, plans and code (spec-driven development), with agent hooks | "AI coding assistant", "generate code from a spec", "developer productivity with AI" | **Strands Agents** is for *building* agents; Kiro is for *developers writing software* |
| **Strands Agents** | **Open-source SDK** for building AI agents in a few lines of code (model-driven: the model plans and calls tools); supports MCP and multi-agent patterns | "open-source framework to build agents", "code-first agent" | **AgentCore** (where you deploy/operate agents) · Bedrock Agents (managed, console-configured) |

## Analytics
| Service | What it does | Stem keywords → pick it | Confused with |
|---|---|---|---|
| **Amazon Quick** | AI-powered workspace for business users: BI dashboards, research, chat agents and automation over company data | "business users ask questions of their data", "BI dashboards with natural language", "AI assistant for employees over enterprise data" | ⚠️ Name note: builds on Amazon QuickSight; older material uses Amazon Q Business for the "enterprise assistant" role |
| **AWS Glue** | Serverless **ETL** and the **Glue Data Catalog** (metadata) | "prepare and transform data", "data catalog", "ETL" | **DataBrew** = no-code visual data prep |
| **AWS Glue DataBrew** | **Visual, no-code** data cleaning and normalization (250+ transforms), data profiling | "clean data without code", "profile data quality" | Glue (code/ETL jobs) |
| **AWS Lake Formation** | Build and **govern data lakes** with fine-grained (table/column/row) access control | "central permissions for the data lake" | IAM alone (coarser); Glue Catalog (metadata, not permissions) |
| **Amazon EMR** | Managed **big data** frameworks (Spark, Hadoop) | "process petabytes with Spark" | Glue (serverless ETL) |
| **Amazon Redshift** | **Data warehouse** for SQL analytics (has Redshift ML) | "analytics on structured historical data", "SQL warehouse" | Aurora/RDS (transactional databases) |
| **Amazon OpenSearch Service** | Search and log analytics, and a **vector database** (k-NN) for semantic search/RAG; **OpenSearch Serverless** is a common Knowledge Bases store | "vector search", "semantic search", "store embeddings" | Kendra (managed enterprise search, ⚠️ not in scope) |
| **AWS Data Exchange** | Find and subscribe to **third-party datasets** | "buy external data for training" | Not a storage service |

## Databases (and vector storage)
| Service | Role in AI | Stem keywords → pick it |
|---|---|---|
| **Amazon Aurora** (PostgreSQL) | Relational DB with **pgvector** for embeddings; a Knowledge Bases vector store | "vectors next to relational data", "already use PostgreSQL" |
| **Amazon RDS for PostgreSQL** | Managed PostgreSQL with **pgvector** | Same idea, standard RDS |
| **Amazon Neptune** | **Graph** database; Neptune Analytics supports vector search and **GraphRAG** | "relationships", "knowledge graph", "GraphRAG" |
| **Amazon DocumentDB** | MongoDB-compatible document DB with **vector search** | "JSON documents + vectors", "MongoDB compatible" |
| **Amazon DynamoDB** | Serverless key-value/NoSQL: chat history, session state, metadata | "store conversation history", "low-latency key-value" |
| **Amazon ElastiCache** | In-memory cache; supports vector search (e.g. **semantic caching** of LLM responses) | "cache responses to cut latency and cost" |

🎯 Exam signal: the four vector stores the guide names are **OpenSearch Service, Aurora, Neptune, RDS for PostgreSQL**. "Store embeddings" → one of these. DynamoDB isn't the classic vector-store answer.

## Compute & Containers
| Service | What it does | Stem keywords → pick it |
|---|---|---|
| **Amazon EC2** | Virtual servers, incl. GPU instances and AWS chips: **Trainium** (training) and **Inferentia** (inference) | "self-host a model with full control", "lowest-cost inference chips" |
| **AWS Lambda** | Serverless functions, event-driven | "invoke Bedrock when a file lands in S3", action groups for agents |
| **Amazon ECS / EKS** | Run containers (ECS = AWS-native, EKS = Kubernetes) | "containerized model serving", "Kubernetes" |

## Storage, Networking, Cost
| Service | What it does | Stem keywords → pick it |
|---|---|---|
| **Amazon S3** | Object storage: training data, documents for Knowledge Bases, model artifacts, logs | "data lake", "store training data", "source for RAG" |
| **Amazon S3 Glacier** | Low-cost **archival** storage | "retain for 7 years, rarely accessed" |
| **Amazon VPC** | Isolated network | "private network for training and endpoints" |
| **Amazon CloudFront** | CDN for low-latency delivery | "serve the app globally" |
| **AWS Budgets** | Set cost/usage **budgets and alerts** | "alert when GenAI spend exceeds $X" |
| **AWS Cost Explorer** | **Analyze** past and forecast cost and usage | "which service drove last month's cost?" |

## Security, Identity, Compliance, Management & Governance
| Service | What it does | Stem keywords → pick it | Confused with |
|---|---|---|---|
| **AWS IAM** | Users, roles, policies; least privilege | "who can invoke which model" | Lake Formation (data-lake permissions) |
| **AWS KMS** | Create and control **encryption keys** | "customer-managed keys", "encrypt at rest" | **Secrets Manager** stores secrets; KMS manages keys |
| **AWS Secrets Manager** | Store and **rotate secrets** (passwords, API keys) | "rotate DB credentials", "no hardcoded API keys" | KMS |
| **Amazon Macie** | Discover **sensitive data / PII in S3** | "find PII in S3 buckets" | **Comprehend** detects PII *in text you pass it*; Macie scans *S3 buckets*. **Guardrails** masks PII in prompts/responses |
| **Amazon Inspector** | **Vulnerability** scanning (EC2, containers, Lambda) | "CVEs", "software vulnerabilities" | Macie (data), Config (configuration) |
| **AWS Artifact** | AWS **compliance reports and agreements** | "SOC/ISO report", "BAA" | Config (your resource compliance) |
| **AWS CloudTrail** | **API activity** audit log | "who did what and when" | **CloudWatch** (metrics/logs/alarms) |
| **Amazon CloudWatch** | **Monitoring**: metrics, logs, alarms, dashboards | "latency", "invocation count", "alarm" | CloudTrail (audit) |
| **AWS Config** | **Resource configuration** history and rule compliance | "is encryption enabled on all buckets?" | CloudTrail (actions, not state) |
| **AWS Trusted Advisor** | **Best-practice recommendations** (cost, security, performance, limits) | "recommendations", "underused resources" | Well-Architected Tool (workload review) |
| **AWS Well-Architected Tool** | Review a workload against the pillars and lenses (ML Lens, GenAI Lens) | "architecture review against best practices" | Trusted Advisor (automated account checks) |

---

## Pick the service: the classic confusions

### Text, documents, images
| Need | Service |
|---|---|
| Get text/tables/forms **out of a scanned document** | **Textract** |
| **Understand** text (sentiment, entities, PII, topics) | **Comprehend** |
| Analyze **images/video** (objects, faces, moderation) | **Rekognition** |
| **Generate** text, images or code | **Bedrock** (e.g. Nova, other FMs) |
| Pipeline example: scanned claim → Textract → Comprehend (entities) → Bedrock (summary) | |

### Speech and conversation
| Need | Service |
|---|---|
| Speech → text | **Transcribe** |
| Text → speech | **Polly** |
| Language A → language B | **Translate** |
| Intent-based chatbot / voice bot | **Lex** |
| Example: multilingual voice bot = Transcribe → Translate → Lex/Bedrock → Polly | |

### Where do I build or get the model?
| Situation | Service |
|---|---|
| Use an FM via API, serverless, minimal effort | **Bedrock** |
| Deploy an open-source model into your own account on instances you control | **SageMaker JumpStart** |
| Build, train and deploy a custom model with full control | **SageMaker AI** |
| Business analysts building ML models **without code** | **SageMaker Canvas** (part of SageMaker AI) |
| Common task with a pre-trained AI service (OCR, translation, speech…) | The specific **AI service** (Textract, Translate…), not a custom model |
| Recommendations | **Personalize** |
| Enterprise search | ⚠️ **Amazon Kendra** exists but **isn't on the in-scope list**; for GenAI answers over documents the in-scope answer is **Bedrock Knowledge Bases** (RAG) or **Amazon Quick** for business users |

### Agents
| Need | Service |
|---|---|
| Write an agent in code (open source) | **Strands Agents** |
| Deploy, scale, secure and observe agents (any framework) | **Bedrock AgentCore** |
| Configure a managed agent in Bedrock with action groups + Knowledge Bases | **Bedrock Agents** |
| Connect agents to tools/data in a standard way | **MCP** (AgentCore Gateway can expose APIs as MCP tools) |
| AI help for developers writing software | **Kiro** |
| Modernize legacy apps with agents | **AWS Transform** |

### Monitoring, audit, compliance
| Question | Service |
|---|---|
| Who invoked the model? | **CloudTrail** |
| How many invocations, what latency? | **CloudWatch** |
| What exactly was in the prompt and response? | **Bedrock model invocation logging** (to CloudWatch Logs/S3) |
| Are resources configured compliantly? | **Config** |
| Vulnerabilities in my instances/containers? | **Inspector** |
| PII in my S3 data? | **Macie** |
| AWS's SOC/ISO reports? | **Artifact** |
| Recommendations to improve? | **Trusted Advisor** |
| Encryption keys vs secrets | **KMS** vs **Secrets Manager** |

### Model quality and responsibility (SageMaker AI features)
| Need | Feature |
|---|---|
| Bias detection, SHAP explanations | **SageMaker Clarify** |
| Drift in production | **SageMaker Model Monitor** |
| Human labeling | **SageMaker Ground Truth** |
| Human review of predictions | **Amazon A2I** |
| Model documentation | **SageMaker Model Cards** |
| Store reusable features | **SageMaker Feature Store** |
| Automate ML workflows (MLOps) | **SageMaker Pipelines** |
| Version and approve models | **SageMaker Model Registry** |

---

## Out-of-scope services (don't over-study)
The guide lists services that **won't** be tested, including **Amazon Cognito, GuardDuty, Security Hub, AWS WAF, AWS Shield, Amazon Detective, Route 53, Direct Connect, AWS DMS, DataSync, AWS Backup, Control Tower, Amplify, the IoT services, AWS HealthImaging/HealthOmics, Elemental media services, Amazon SES, Timestream and Keyspaces**.
- If an option names one of these, it's usually a distractor.
- Services that are neither listed in scope nor out of scope (e.g. Kendra, Audit Manager, Forecast, Fraud Detector) can still appear in older material. Recognize them, but prefer the in-scope service when both fit.
