---
tags: [aif-c01, domain2]
---
# 02 Fundamentals of Generative AI (24%)
Back: [[00 Home]] · Services: [[06 AWS AI Services Map]] · Traps: [[07 Anti-Patterns & Distractors]] · Next: [[03 Applications of Foundation Models]]

**What this domain tests:** whether you understand how GenAI works well enough to explain it to a business. That means tokens, embeddings, transformers, diffusion and agents; what GenAI is good and bad at; how to pick a model and measure its value; and which AWS service gives you what. D1 asks "is this ML?" D2 asks "is GenAI the right tool, what will it cost, what can go wrong, and which AWS building block do I use?" Three task statements, about 12 scored items:
- **2.1 Basic GenAI concepts**: tokens, chunking, embeddings, vectors, transformers, FMs, multimodal and diffusion models; use cases; the FM lifecycle; token pricing; context engineering; agentic AI concepts (MCP, multi-agent patterns, memory, tools, orchestration).
- **2.2 Capabilities and limitations**: advantages, disadvantages (hallucination, nondeterminism…), model selection factors, business metrics.
- **2.3 AWS infrastructure and technologies**: Bedrock, SageMaker AI, JumpStart, Amazon Quick, Kiro, Strands Agents, AgentCore; advantages of AWS GenAI services and infrastructure; cost trade-offs.

> [!info] The D2 reasoning recipe
> 1. **Is generation actually needed?** If the output is a fixed label or number, D1's traditional ML may be better.
> 2. **What can go wrong?** Hallucination, nondeterminism, cost per token, and data exposure. The right option usually *mitigates* one of these.
> 3. **Which AWS layer?** A ready-made app (Amazon Quick, Kiro) → a managed FM API with tools (Bedrock, AgentCore) → full ML control (SageMaker AI, JumpStart). Pick the highest layer that meets the need.

---

## 2.1 Basic Concepts of Generative AI
> Guide: *define tokens, chunking, embeddings, vectors, prompt engineering, transformer LLMs, FMs, multimodal and diffusion models; identify GenAI use cases; describe the FM lifecycle, token-based pricing and context engineering; define agentic AI concepts.*

### Foundational vocabulary
| Concept | Definition | Why it matters on the exam |
|---|---|---|
| **Token** | The unit a model reads and writes: a word, part of a word or a symbol (roughly ¾ of an English word on average) | **Pricing**, **context window** limits and latency are all counted in tokens |
| **Context window** | The maximum number of tokens (input + output) the model can handle in one request | Long documents may need chunking or RAG |
| **Chunking** | Splitting long documents into smaller pieces before embedding them | Lets RAG retrieve only the relevant passages; chunk size and overlap affect answer quality |
| **Embedding** | A numeric vector that represents the **meaning** of text, an image or audio; similar meanings → nearby vectors | Powers **semantic search**, RAG, recommendations, clustering |
| **Vector** | An ordered list of numbers (the embedding) stored and searched in a **vector database** | OpenSearch Service, Aurora / RDS for PostgreSQL (pgvector), Neptune, etc. (see [[03 Applications of Foundation Models]]) |
| **Prompt engineering** | Designing the input (instructions, context, examples, format) to steer the output | Cheapest way to improve results; covered in depth in [[03 Applications of Foundation Models]] |
| **Transformer** | The neural network architecture behind modern LLMs; its **self-attention** weighs how every token relates to every other token, in parallel | "Attention mechanism" = transformer |
| **LLM** | A transformer trained on massive text to predict the next token | Text generation, summarization, Q&A, code |
| **Foundation model (FM)** | A large model **pre-trained on broad data** that can be adapted to many tasks (by prompting, RAG or fine-tuning) | One model, many uses; the base of GenAI |
| **Multimodal model** | Accepts and/or produces more than one modality (text, image, audio, video) | "Describe this image" or "answer questions about a chart" |
| **Diffusion model** | Generates images (or video/audio) by learning to **remove noise** step by step, starting from random noise | Image generation (Stable Diffusion, Nova Canvas) |
| **Inference parameters** | Settings like temperature, top-p, max tokens | Control randomness and length (detail in [[03 Applications of Foundation Models]]) |

```mermaid
flowchart LR
  T[Text: 'refund policy'] --> TK[Tokenizer → tokens]
  TK --> EM[Embedding model → vector 0.12, -0.8, ...]
  EM --> VDB[(Vector database)]
  Q[User question → vector] --> VDB
  VDB -- nearest neighbours --> CH[Relevant chunks]
  CH --> LLM[LLM generates grounded answer]
```

> [!warning] Trap
> An **embedding model** turns content into vectors for search. It does **not** generate text. "Store documents for semantic search" → embeddings + a vector store. "Write the answer" → a text-generation FM.

### Other model families worth recognizing
| Family | What it does | Example use |
|---|---|---|
| **GAN** (generative adversarial network) | A generator and a discriminator compete | Synthetic images, data augmentation |
| **VAE** (variational autoencoder) | Encodes data into a compressed latent space and decodes new samples | Synthetic data, anomaly detection |
| **Diffusion** | Iterative denoising | High-quality images |
| **Transformer** | Attention over sequences | Text, code, increasingly multimodal |

### GenAI use cases
| Use case | Example | Typical AWS option |
|---|---|---|
| **Image, video and audio generation** | Marketing images, product shots, video clips, voice | Nova Canvas (image), Nova Reel (video), Stability models on Bedrock; Polly for text-to-speech |
| **Summarization** | Summarize calls, contracts, reports | Text FMs on Bedrock |
| **AI assistants** | Employee Q&A over company data | Amazon Quick, Bedrock Knowledge Bases |
| **Translation** | Context-aware translation, tone adaptation | FMs or Amazon Translate |
| **Code generation** | Write, explain, test, refactor code | Kiro; AWS Transform for large-scale modernization (e.g. .NET, mainframe, VMware) |
| **Customer service agents** | Answer and resolve customer requests, take actions | Bedrock Agents / AgentCore, Lex + FMs |
| **Search** | Semantic search by meaning, not keywords | Embeddings + OpenSearch Service |
| **Recommendation engines** | Personalized, explained recommendations | Embeddings + FMs; Amazon Personalize (traditional ML) |

### The FM lifecycle
```mermaid
flowchart LR
  A[Data selection] --> B[Model selection]
  B --> C[Pre-training]
  C --> D[Fine-tuning]
  D --> E[Evaluation]
  E --> F[Deployment]
  F --> G[Feedback]
  G -- improve --> D
```
| Stage | What happens | Who usually does it |
|---|---|---|
| **Data selection** | Choose large, diverse, high-quality, legally usable data | Model provider (pre-training); you (fine-tuning) |
| **Model selection** | Choose an architecture or an existing FM that fits the task, modality, cost and latency | You |
| **Pre-training** | Self-supervised learning on huge unlabeled corpora; extremely expensive | Model provider |
| **Fine-tuning** | Adapt the FM to a task or domain with smaller, often labeled data | You (optional) |
| **Evaluation** | Benchmarks, human review, automated metrics, LLM-as-a-judge | You |
| **Deployment** | Serve through an API or endpoint | You (Bedrock makes this serverless) |
| **Feedback** | Collect user ratings and errors; feed back into prompts, data and fine-tuning | You |

🎯 Exam signal: most customers **start at model selection** and skip pre-training entirely: they pick an existing FM on Bedrock and adapt it.

### Token-based pricing
- Managed FMs charge **per input token** and **per output token**. Output tokens usually cost **more** than input tokens.
- Cost grows with **prompt length** (long context, many examples, big RAG chunks) and **response length**.
- Latency grows with **output length** (tokens are generated one at a time) and with model size.
- Levers to cut cost: shorter prompts, a **smaller model** that still meets quality, **max-token limits**, **prompt caching** for repeated prefixes, **batch inference** for non-urgent work, retrieving fewer but better chunks.

| Bedrock pricing mode | How you pay | Best for |
|---|---|---|
| **On-demand** | Per token, no commitment | Variable or unpredictable traffic, prototyping |
| **Batch inference** | Per token at a **discount** (often around 50% of on-demand; check current pricing), results delivered asynchronously to S3 | Large, non-urgent jobs (classify a million reviews overnight) |
| **Provisioned Throughput** | Reserved **model units** by the hour, with optional 1- or 6-month commitment | **Guaranteed, steady high throughput**; historically required to serve many **custom (fine-tuned) models** |
| **Prompt caching** | Cached prefix tokens are cheaper and faster on supported models | Long, repeated system prompts or documents |

> [!warning] Trap
> "Unpredictable, low traffic" → **on-demand**, not Provisioned Throughput (you'd pay for idle capacity). "Predictable, high, steady volume needing guaranteed capacity" → **Provisioned Throughput**.

### Context engineering
Context engineering is the discipline of deciding **what goes into the model's context window** for each request, and in what order. It's broader than prompt wording.
| Context ingredient | Example |
|---|---|
| **Instructions / system prompt** | Role, rules, output format |
| **Retrieved knowledge** | RAG chunks from a knowledge base |
| **Conversation history / memory** | Prior turns, user preferences, summaries of long sessions |
| **Tool definitions and results** | Which tools exist, plus what they returned |
| **Examples** | Few-shot demonstrations |
| **State** | Task progress in an agent loop |

Why it matters: the context window is **finite and billed by the token**. Too little context → hallucination. Too much irrelevant context → higher cost and latency, and worse answers (the relevant facts get buried). Good context engineering: retrieve only what's relevant, summarize or trim old history, put stable content first so it can be **cached**, and keep tool definitions concise.

### Agentic AI concepts
An **AI agent** = an FM that **reasons, plans and acts** in a loop: understand the goal → choose a tool → call it → observe the result → decide the next step → stop when done.
```mermaid
flowchart LR
  U[Goal from user] --> P[FM reasons & plans]
  P --> T{Need a tool?}
  T -- yes --> C[Call tool / API / MCP server]
  C --> O[Observe result]
  O --> P
  T -- no --> R[Final answer / action complete]
  M[(Memory: short-term + long-term)] <--> P
```
| Concept | Meaning | Example |
|---|---|---|
| **Tool usage** | The agent calls functions/APIs (search, database query, send email, run code) described to it in a schema | "Check order status" calls the order API |
| **Memory management** | **Short-term** memory (the current session's context) and **long-term** memory (facts and preferences persisted across sessions) | Remembers a customer's preferred language next week |
| **Workflow orchestration** | Coordinating the steps: a fixed, predefined workflow vs an agent choosing dynamically | A deterministic pipeline for invoice processing vs an open-ended research agent |
| **Model Context Protocol (MCP)** | An **open standard** for connecting agents/AI apps to external tools and data sources through MCP **servers**; build an integration once, reuse it with any MCP-compatible agent | Expose a CRM through an MCP server so any agent can use it |
| **Multi-agent system** | Several specialized agents collaborating on a task | A research agent, a writer agent and a reviewer agent |

**Multi-agent patterns**
| Pattern | How it works | Use when |
|---|---|---|
| **Supervisor / orchestrator** (hierarchical) | A supervisor agent breaks down the task, delegates to specialist sub-agents and combines their results | Complex tasks with distinct specialties (Bedrock supports multi-agent collaboration with a supervisor) |
| **Sequential / pipeline** | Agents pass work along a fixed chain | Well-defined stages (extract → validate → summarize) |
| **Parallel** | Agents work at the same time on independent parts, then merge | Speed; independent sub-tasks |
| **Peer-to-peer / swarm / network** | Agents hand off to each other dynamically | Open-ended collaboration |

**Multi-agent communication patterns**: agents communicate through the orchestrator (hub-and-spoke), through direct **handoffs**, or through **shared memory/state**. Open protocols standardize this: MCP connects agents to **tools and data**, and agent-to-agent protocols (e.g. **A2A**) connect **agents to other agents**.

🎯 Exam signal: "standardize how agents connect to many external tools and data sources" → **MCP**. "Agent must remember user preferences between sessions" → **long-term memory** (e.g. AgentCore Memory). "Break a complex task across specialist agents" → **supervisor multi-agent pattern**.

> [!warning] Trap
> Agents aren't always the answer. If the steps are fixed and known, a **predefined workflow** is cheaper, faster and more predictable than an autonomous agent.

---

## 2.2 Capabilities and Limitations of GenAI for Business Problems
> Guide: *describe GenAI's advantages and disadvantages; identify factors for selecting a GenAI model; determine business value and metrics.*

### Advantages
| Advantage | What it means for the business |
|---|---|
| **Adaptability** | One FM handles many tasks (summarize, classify, draft, translate) with no retraining |
| **Responsiveness** | Real-time answers at any hour, at scale |
| **Conversational capabilities** | Natural-language interaction; users don't need special query languages |
| **Content generation** | Produces drafts, images, code and variations quickly |
| Others | Personalization at scale, speed to prototype, works on unstructured data |

### Disadvantages
| Disadvantage | Meaning | Mitigation |
|---|---|---|
| **Hallucinations** | Fluent, confident, **false** output | **RAG grounding**, Guardrails contextual grounding checks, citations, human review, lower temperature |
| **Interpretability** | Hard to explain *why* an FM produced an output (a black box with billions of parameters) | Use explainable traditional ML where reasons are required; show sources; document with Model Cards |
| **Inaccuracy** | Wrong facts, outdated knowledge (a **training cutoff**), weak maths | RAG for fresh data, tools for calculation, evaluation |
| **Nondeterminism** | The same prompt can give different outputs | Lower temperature, structured output, validation; don't use GenAI where exact repeatability is mandatory |
| Others | Cost per token, latency, bias inherited from training data, toxicity, IP/copyright risk, prompt injection | Guardrails, smaller models, governance ([[04 Guidelines for Responsible AI]], [[05 Security, Compliance & Governance]]) |

> [!warning] Trap
> Setting **temperature to 0** reduces randomness, but it does **not** eliminate hallucinations. A model can be consistently wrong. Facts need **grounding** (RAG).

### Factors to consider when selecting a GenAI model
| Factor | Questions to ask |
|---|---|
| **Model type / modality** | Text, image, embeddings, multimodal, speech? |
| **Capabilities** | Reasoning, coding, languages supported, tool use, context window length |
| **Performance requirements** | Quality bar on *your* evaluation data |
| **Latency** | Real-time chat vs batch; smaller models are faster |
| **Cost** | Price per token × expected volume; smaller often cheaper |
| **Constraints** | Context window, rate limits, Region availability, customization support |
| **Compliance** | Data residency, licensing, provider terms, industry rules |
| **Model complexity / size** | Bigger isn't always better: choose the **smallest model that meets the quality bar** |

### Business value and metrics for GenAI
| Metric | Measures |
|---|---|
| **Cross-domain performance** | How well one model performs across varied tasks or departments |
| **ROI** | Value created vs total cost (tokens, build, people) |
| **Efficiency** | Time saved per task, tickets handled per agent, faster cycle time |
| **Conversion rate** | Share of users completing a purchase or goal (e.g. after AI recommendations) |
| **Average revenue per user (ARPU)** | Revenue impact per user |
| **Accuracy** | Correctness of outputs on business tasks |
| **Customer lifetime value (CLV)** | Long-term value of retained or more-engaged customers |

🎯 Exam signal: "the executive asks whether the chatbot is worth it" → a **business metric** (ROI, cost per interaction, conversion, CSAT), not a technical metric like ROUGE.

---

## 2.3 AWS Infrastructure and Technologies for Building GenAI Applications
> Guide: *identify AWS services for GenAI (Bedrock, SageMaker AI, JumpStart, Amazon Quick, Kiro, Strands Agents, AgentCore); describe the advantages of AWS GenAI services and infrastructure; describe cost trade-offs.*

### The AWS GenAI stack
```mermaid
flowchart TB
  A["Applications: Amazon Quick (business users) · Kiro (developers)"]
  B["Build with FMs & agents: Amazon Bedrock (FMs, Knowledge Bases, Agents, Guardrails, Prompt Management, Model Evaluation) · Bedrock AgentCore · Strands Agents"]
  C["Build/train your own: Amazon SageMaker AI · SageMaker JumpStart"]
  D["Infrastructure: EC2 GPU/Trainium/Inferentia instances · S3 · VPC · IAM · KMS"]
  A --> B --> C --> D
```

### Services and what they're for
| Service | What it is | Pick it when the stem says… |
|---|---|---|
| **Amazon Bedrock** | **Fully managed, serverless** access to FMs from Amazon and third parties (Anthropic, Meta, Mistral, Cohere, AI21, Stability AI and others) through one API | "Build a GenAI app without managing infrastructure", "choose among multiple FMs" |
| Bedrock features | **Knowledge Bases** (managed RAG), **Agents** (managed agents), **Guardrails** (safety), **Model customization** (fine-tuning, continued pre-training, distillation), **Model Evaluation**, **Prompt Management**, **Flows** (visual workflows), **Playgrounds** | Detailed in [[03 Applications of Foundation Models]] |
| **Amazon Nova** | Amazon's own family of FMs on Bedrock: text/multimodal understanding models (e.g. Micro, Lite, Pro, Premier), **Nova Canvas** (images), **Nova Reel** (video), **Nova Sonic** (speech-to-speech); newer Nova generations keep being added | "Cost-effective Amazon-built model", "generate images/video on Bedrock" |
| **Amazon SageMaker AI** | Full ML platform to build, train, fine-tune and deploy any model, including FMs, with control over infrastructure | "Full control", "custom training", "bring your own model" |
| **SageMaker JumpStart** | ML hub with **pre-trained FMs and models** (many open-weight) you can deploy to SageMaker endpoints or fine-tune in a few clicks | "Quickly deploy an open-source FM into our own account/endpoints" |
| **Amazon Quick** | Agentic AI workspace for **business users**: BI dashboards, natural-language Q&A, research and automation over company data and apps | "Business users ask questions of company data without code" |
| **Kiro** | **Agentic IDE/CLI** for developers: spec-driven development (requirements → design → tasks), code generation, agent hooks | "Accelerate software development with AI agents" |
| **Strands Agents** | AWS's **open-source SDK** for building AI agents in a few lines of code, using a model-driven approach (the model plans and calls tools); works with Bedrock and other providers and supports MCP | "Developers want an open-source framework to build agents" |
| **Amazon Bedrock AgentCore** | Managed services to **deploy and operate agents securely at scale**, with any framework (Strands, LangGraph, CrewAI…) and any model | "Move an agent prototype to production with security, memory, identity and observability" |
| **AWS Transform** | Agentic AI service for **migration and modernization** (e.g. .NET, mainframe, VMware workloads) | "Modernize legacy code at scale with AI" |

### Amazon Bedrock AgentCore components
| Component | Purpose |
|---|---|
| **AgentCore Runtime** | Serverless, session-isolated hosting for agents, including long-running workloads |
| **AgentCore Memory** | Managed **short-term and long-term memory** for agents |
| **AgentCore Gateway** | Turns APIs and Lambda functions into agent-ready tools (including as **MCP** tools) and connects agents to them |
| **AgentCore Identity** | Agent identity and **access management**: lets agents act on behalf of users and access AWS and third-party services securely (OAuth, API keys) |
| **AgentCore Policy** | Defines what an agent is **allowed to do** with tools, enforced outside the agent's own code (see [[05 Security, Compliance & Governance]]) |
| **AgentCore Code Interpreter** | Sandboxed code execution for agents |
| **AgentCore Browser** | Managed cloud browser so agents can use websites |
| **AgentCore Observability** | Tracing, debugging and monitoring of agent behaviour (CloudWatch) |

⚠️ Product note: AgentCore keeps adding components (e.g. evaluations). Learn the core idea: *Strands/frameworks build the agent; AgentCore runs, secures and observes it.*

🎯 Exam signal: "build an agent" (code framework) → **Strands Agents**. "Run that agent in production with memory, identity and monitoring" → **AgentCore**. "Fully managed agent configured in the console that calls APIs and a knowledge base" → **Bedrock Agents**.

### Advantages of AWS GenAI services
| Advantage | Example |
|---|---|
| **Accessibility** | FMs from many providers behind one API and console |
| **Lower barrier to entry** | No ML expertise or GPUs needed to start; playgrounds, Canvas, Amazon Quick |
| **Efficiency** | Managed RAG, agents and guardrails instead of building them |
| **Cost-effectiveness** | Pay per token, serverless, no idle infrastructure |
| **Speed to market** | Prototype in days, swap models without rewriting the app |
| **Meeting business objectives** | Customize with your data (RAG, fine-tuning), integrate with existing AWS data |

### Benefits of AWS infrastructure for GenAI
| Benefit | What it means |
|---|---|
| **Security** | Your data is encrypted in transit and at rest (KMS), private connectivity (**PrivateLink**/VPC), IAM control; in Bedrock, **your prompts and outputs aren't used to train the base FMs** or shared with model providers |
| **Compliance** | Bedrock is in scope for common standards (e.g. SOC, ISO, HIPAA eligibility, GDPR support; check AWS Artifact for current reports) |
| **Responsibility** | AWS's responsible AI commitments, AI Service Cards, the **shared responsibility model** |
| **Safety** | Built-in Guardrails, content filtering, watermarking on Amazon image models |
| Purpose-built silicon | **AWS Trainium** (training) and **AWS Inferentia** (inference) chips lower cost per unit of performance |

### Cost trade-offs of AWS GenAI services
| Trade-off | Explanation |
|---|---|
| **Responsiveness** | Faster, real-time answers need on-demand/provisioned capacity and smaller or faster models; batch is cheaper but slower |
| **Availability** | Higher availability may need provisioned capacity or **cross-Region inference** (routes traffic across Regions to handle bursts) |
| **Redundancy** | Multi-Region setups cost more but survive Regional issues |
| **Performance** | Bigger models = better quality on hard tasks, but higher cost and latency |
| **Regional coverage** | Not every model is available in every Region; data residency may limit your choices |
| **Token-based pricing** | Pay for what you use; long prompts and outputs raise costs |
| **Provisioned throughput** | Guaranteed capacity at a fixed hourly cost; wasteful if under-used |
| **Custom models** | Fine-tuning has training costs plus hosting costs (often provisioned throughput) and storage |

### Worked mini-example: picking the AWS layer
| Need | Choice | Why |
|---|---|---|
| Sales team wants to ask natural-language questions of dashboards and documents | **Amazon Quick** | Ready-made app for business users |
| Product team builds a support chatbot grounded in help-center articles | **Bedrock + Knowledge Bases + Guardrails** | Managed RAG, safety, no infrastructure |
| Dev team builds a custom multi-tool agent in Python, then runs it in production | **Strands Agents** to build → **AgentCore** to run | Open-source build, managed secure runtime |
| Data science team needs an open-weight model in its own VPC with full control over instances | **SageMaker JumpStart / SageMaker AI** | Control over hosting and fine-tuning |
| 2 million product descriptions to rewrite, no deadline pressure | **Bedrock batch inference** | Discounted, asynchronous |
| Developers want an AI pair programmer that plans features from specs | **Kiro** | Agentic, spec-driven IDE |
