---
tags: [aif-c01, domain3]
---
# 03 Applications of Foundation Models (28%)
Back: [[00 Home]] · Services: [[06 AWS AI Services Map]] · Traps: [[07 Anti-Patterns & Distractors]] · Next: [[04 Guidelines for Responsible AI]]

**What this domain tests:** whether you can take a business need and say *which* foundation model fits, *how* to adapt it (prompt, RAG, fine-tune, distill, pre-train), *how* to prompt it safely, and *how* to show it actually works. It's the heaviest domain (≈ 14 scored items), and almost everything here happens inside **Amazon Bedrock**. Four task statements:
- **3.1 Design considerations for applications that use FMs**: selection criteria, inference parameters, RAG and Knowledge Bases, vector stores, the cost of each customization approach, AI agents.
- **3.2 Choose effective prompt engineering techniques**: prompt constructs, zero/one/few-shot, chain-of-thought, templates, best practices, prompt risks, Bedrock Prompt Management.
- **3.3 Training and fine-tuning FMs**: pre-training, fine-tuning, continued pre-training, distillation, instruction tuning, transfer learning, data preparation, RLHF.
- **3.4 Evaluating FM performance**: human evaluation, benchmarks, Bedrock Model Evaluation, ROUGE/BLEU/BERTScore/LLM-as-a-judge, evaluating RAG/agents/workflows, business metrics.

> [!info] The D3 reasoning recipe
> 1. **What's missing?** Facts (→ RAG), behaviour/style/format (→ prompting, then fine-tuning), domain vocabulary (→ continued pre-training), speed or cost at the same quality (→ smaller model, distillation, prompt caching), the ability to *act* (→ agents).
> 2. **Take the cheapest rung that closes the gap** ([[#The customization ladder]]).
> 3. **Measure it** with a metric that fits the task (ROUGE for summaries, BLEU for translation, task completion for agents, plus a business metric).

---

## 3.1 Design Considerations for Applications That Use FMs
> Guide: *identify selection criteria to choose FMs; describe the effect of inference parameters; define RAG and its business applications (Bedrock Knowledge Bases); identify AWS services that store embeddings in vector databases; explain cost trade-offs of customization approaches (pre-training, fine-tuning, in-context learning, RAG, distillation); define the role of AI agents and their business applications.*

### FM selection criteria
| Criterion | Question to ask | Typical exam cue |
|---|---|---|
| **Cost** | Price per input/output token, or Provisioned Throughput per hour? | "Minimize cost" → smaller model, batch inference, caching |
| **Modality** | Text only? Images in? Images/video out? Embeddings? | "Generate product images" → image model (e.g. Amazon Nova Canvas, Stability); "search images by text" → multimodal embeddings |
| **Latency** | Real-time chat, or overnight batch? | "Sub-second responses" → smaller/faster model; "millions of documents overnight" → batch inference |
| **Multilingual** | Does it support the users' languages well? | "Customers in 12 languages" |
| **Model size / complexity** | Bigger = more capable but slower and pricier | "Simple classification at high volume" → small model |
| **Customization** | Does Bedrock support fine-tuning / distillation for this model? | "Must fine-tune on our data" |
| **Input/output length (context window)** | Will the whole document fit? How long can the answer be? | "Summarize 300-page contracts" → large context window |
| **Prompt caching** | Is a long prefix (system prompt, document, examples) reused across calls? | "Same long context in every request" → enable caching |
| Also | Licensing, provider terms, Region availability, compliance, accuracy on your own eval set | "Must stay in eu-west-1" |

**Prompt caching** stores the processed form of a repeated prompt prefix (a long system prompt, a reference document, few-shot examples), so later calls that start with the same prefix skip reprocessing it. Cached tokens are billed at a reduced rate and the response comes back faster (AWS cites large reductions on the cached portion: up to ~90% cost and ~85% latency). It only helps when the **prefix is identical and reused**, and it's only available on supported models.

🎯 Exam signal: "Which model?" is rarely "the biggest one". Pick the model that meets the **binding constraint** (modality, latency, cost, language, context length) and has been **tested on your own data**. Bedrock lets you swap models behind one API, so you can evaluate several (see 3.4).

### Inference parameters
Inference parameters change **how** the model samples its next token. They don't change what the model **knows**.

| Parameter | What it does | Low value → | High value → |
|---|---|---|---|
| **Temperature** | Flattens or sharpens the probability distribution | More deterministic, focused, repetitive | More random, creative, diverse (more hallucination risk) |
| **Top-p** (nucleus sampling) | Samples only from the smallest set of tokens whose probabilities add up to p | Only the most likely tokens | A wider set of candidates |
| **Top-k** | Samples only from the k most likely tokens | Safe, predictable wording | More variety |
| **Max tokens / response length** | Hard cap on output length | Short answers; may cut off mid-sentence | Longer answers, higher cost and latency |
| **Stop sequences** | Strings that end generation when produced | n/a | n/a: used to stop at a delimiter (e.g. `</answer>`, "Human:") |
| **Length / repetition / presence penalties** (model-dependent) | Penalize long outputs or repeated tokens | n/a | Less repetition, shorter or more varied text |

- **Input length** matters too: a longer prompt costs more tokens, takes longer, and can bury the key instruction. It can also exceed the context window.
- Rules of thumb: **factual Q&A, extraction, classification, code** → low temperature (≈ 0–0.3). **Brainstorming, marketing copy, stories** → higher temperature (≈ 0.7–1.0).

> [!warning] Trap
> "Lower the temperature to stop hallucinations about our product catalog." Lower temperature makes answers *more consistent*, but the model still doesn't know your catalog. Missing facts need **RAG** (grounding), not a parameter. Also: "increase max tokens to make the answer more accurate": length isn't accuracy.

### Retrieval Augmented Generation (RAG)
**RAG** = retrieve relevant passages from your own data at query time and put them in the prompt, so the FM answers **grounded** in them. You don't change the model's weights.

```mermaid
flowchart LR
  subgraph Ingestion [Ingestion, offline]
    A[Documents: S3, web, Confluence, SharePoint, Salesforce] --> B[Parse and chunk]
    B --> C[Embeddings model]
    C --> D[(Vector store)]
  end
  subgraph Query [Query time]
    Q[User question] --> E[Embed the question]
    E --> F[Similarity search, top-k chunks]
    D --> F
    F --> G[Augmented prompt: question + chunks]
    G --> H[FM generates answer + citations]
  end
```

**Why RAG (business value):** answers from **current, private, proprietary** data without retraining; fewer hallucinations; **citations** users can check; update knowledge by re-syncing documents instead of retraining; access to the data can be controlled. Typical applications: internal knowledge assistants (HR policies, IT runbooks), customer-support bots over product manuals, legal/contract Q&A, research over reports.

### Amazon Bedrock Knowledge Bases (managed RAG)
| Piece | What to know |
|---|---|
| **Data sources** | Amazon S3 is the classic one. Connectors also exist for web crawlers, Confluence, SharePoint, Salesforce and custom sources. Syncing ingests new or changed content. |
| **Parsing** | Default text parsing, or an FM / Bedrock Data Automation for complex documents (tables, images in PDFs) |
| **Chunking strategies** | **Default / fixed-size** (a set number of tokens with overlap) · **hierarchical** (small child chunks for precise search, larger parent chunks returned for context) · **semantic** (split where the meaning changes) · **no chunking** (each file is one chunk) · **custom** (your own Lambda function) |
| **Embeddings model** | Turns chunks and questions into vectors, e.g. **Amazon Titan Text Embeddings** or **Cohere Embed**. Use the same embeddings model for documents and queries. |
| **Vector store** | Quick-create defaults to **Amazon OpenSearch Serverless**, or bring your own (table below) |
| **APIs** | **`Retrieve`** = return the relevant chunks only (you build the prompt yourself) · **`RetrieveAndGenerate`** = retrieve, then generate the answer with an FM, **with citations** to the source chunks |
| **Extras** | Metadata filtering (e.g. by department or date), reranking models, structured-data retrieval (natural language → SQL over data warehouses), GraphRAG with Neptune Analytics |

🎯 Exam signal: "Chatbot must answer from the company's internal documents, stay current as they change, and show sources, with **the least operational overhead**" → **Bedrock Knowledge Bases**, not fine-tuning and not a self-built pipeline.

### Vector databases on AWS
A vector database stores **embeddings** and does fast **similarity search** (k-nearest neighbours). The guide names these:

| Service | Vector capability | When it fits |
|---|---|---|
| **Amazon OpenSearch Service** (managed clusters or **Serverless**) | k-NN vector search plus full-text search (hybrid) | Default for Bedrock KBs; large-scale search, hybrid keyword + semantic, low latency |
| **Amazon Aurora PostgreSQL** | **pgvector** extension | Already on Aurora/PostgreSQL; want vectors next to relational data |
| **Amazon RDS for PostgreSQL** | **pgvector** extension | Same idea on RDS |
| **Amazon Neptune** (Neptune Analytics) | Vector search over graph data, used for **GraphRAG** | Relationships between entities matter (knowledge graphs, fraud rings) |

Other options you may see (support and names change, so check current docs): Bedrock Knowledge Bases can also use third-party stores such as **Pinecone**, **Redis Enterprise Cloud** and **MongoDB Atlas**, and AWS has added **Amazon S3 Vectors** for low-cost vector storage. **Amazon DocumentDB**, **Amazon MemoryDB** and **Amazon ElastiCache** also offer vector search. If an option on the exam names a service the guide lists (OpenSearch, Aurora, RDS PostgreSQL, Neptune), it's the safe answer.

> [!warning] Trap
> **Amazon DynamoDB** or plain **S3** as "the vector database for semantic search" in a classic stem: they store data, but (apart from the newer S3 Vectors) they don't do similarity search. **Amazon Redshift** and **Amazon Athena** are analytics, not vector stores.

### The customization ladder
Go up only when the rung below can't do the job. Every step up costs more money, more data and more time.

```mermaid
flowchart BT
  P[Prompt engineering / in-context learning] --> R[RAG]
  R --> F[Fine-tuning]
  F --> C[Continued pre-training]
  C --> S[Pre-training from scratch]
  F -. smaller, cheaper copy .-> D[Distillation]
```

| Approach | Changes the weights? | Data needed | Cost | Use when |
|---|---|---|---|---|
| **Prompt engineering / in-context learning** (instructions, few-shot examples in the prompt) | No | A few examples | Lowest: only tokens per call (long prompts add up) | Behaviour or format can be described or shown in the prompt |
| **RAG** | No | Your documents (unlabeled) | Low–moderate: embeddings, vector store, longer prompts | The model needs **current, private or frequently changing facts**, with citations |
| **Fine-tuning** | Yes (a private copy) | **Labeled** prompt–completion pairs (hundreds to thousands) | Moderate–high: training job + hosting the custom model | Need a consistent **style, tone, format** or a specialized task the prompt can't achieve |
| **Continued pre-training** | Yes | Large volumes of **unlabeled** domain text | High | The model needs a domain's **vocabulary and language** (medical, legal, finance jargon) |
| **Distillation** | Yes (trains a smaller "student" model) | Prompts; the "teacher" model generates the responses | Training cost once, then **cheaper and faster inference** | Need near-large-model quality on a specific task at small-model cost and latency |
| **Pre-training from scratch** | Builds a new model | Massive datasets, huge compute | Highest by far (millions of dollars, months) | Almost never the right answer on this exam |

- **Amazon Bedrock Model Distillation:** a large *teacher* model generates responses to your prompts, and Bedrock uses them to fine-tune a smaller *student* model from the same family. The result is faster and cheaper to run, with accuracy close to the teacher **for that use case**.
- **Hosting custom models in Bedrock:** a fine-tuned or continued-pre-trained model has traditionally needed **Provisioned Throughput** (capacity you buy per model unit for a term) before you can run inference on it. AWS has since added on-demand inference for some customized models, but for the exam "use a custom model in Bedrock" → **Provisioned Throughput** is the expected answer. That hosting cost is part of why fine-tuning sits above RAG on the ladder.
- **Fine-tuning freezes knowledge at training time.** If the facts change weekly, you'd have to retrain weekly. RAG just re-syncs.

🎯 Exam signal: *"latest", "frequently updated", "proprietary documents", "cite sources"* → **RAG**. *"Brand voice", "always respond in this format", "specialized task with labeled examples"* → **fine-tuning**. *"Lots of unlabeled industry text, model doesn't understand our terminology"* → **continued pre-training**. *"Same quality, lower latency/cost on one task"* → **distillation** (or a smaller model).

### AI agents
An **AI agent** uses an FM to **reason, plan and take actions**: it breaks a goal into steps, calls tools or APIs, looks at the results, and keeps going until the task is done. RAG *answers*; an agent *does*.

| Building block | Amazon Bedrock Agents | Amazon Bedrock AgentCore |
|---|---|---|
| What it is | Fully managed agent: you give instructions, an FM, **action groups** and knowledge bases, and Bedrock runs the reasoning loop (ReAct-style orchestration) | A set of services to **deploy and operate agents at scale**, built with any framework (e.g. **Strands Agents**, LangGraph, CrewAI) and any model |
| Tools | **Action groups**: APIs described by an OpenAPI schema or function definitions, carried out by **Lambda functions** (or returned to your app) | **Gateway** turns APIs and Lambda functions into agent tools (MCP-compatible) |
| Knowledge | Attach **Knowledge Bases** for RAG | Any retrieval you build |
| Memory | Session memory across conversations | **Memory** (short- and long-term) |
| Other | Return of control, user confirmation before an action, guardrails, trace to see the agent's reasoning steps | **Runtime** (serverless, session isolation) · **Identity** (agent access to AWS and third-party services) · **Policy** (rules on what agents may do) · **Observability** · built-in tools such as a code interpreter and a browser |

**Business applications:** customer-service agents that look up and change orders, IT helpdesk agents that reset passwords or open tickets, travel and booking assistants, insurance claims processing, sales assistants that query a CRM, coding agents (Kiro). The basic concepts (multi-agent patterns, MCP, memory, orchestration) are in [[02 Fundamentals of Generative AI]].

🎯 Exam signal: "Chatbot must **book**, **update**, **submit** or **call our APIs** across several steps" → **Bedrock Agents** (action groups + Lambda). "Answer questions from documents" alone → **Knowledge Bases**. "Run agents built with open-source frameworks securely in production, at scale" → **AgentCore**.

> [!warning] Trap
> Picking fine-tuning to "teach the model to call our order API". Tools are given to the model through **agents and action groups**. Fine-tuning doesn't connect anything.

---

## 3.2 Choose Effective Prompt Engineering Techniques
> Guide: *define the concepts and constructs of prompt engineering (context, instruction, negative prompts); define techniques (chain-of-thought, zero-shot, single-shot, few-shot, prompt templates); identify benefits and best practices; define risks and limitations (exposure, poisoning, hijacking, jailbreaking); describe prompt versioning and management with Amazon Bedrock Prompt Management.*

### Anatomy of a prompt
| Construct | Purpose | Example |
|---|---|---|
| **Instruction** | The task | "Summarize the support ticket in 3 bullet points." |
| **Context** | Background the model needs | "You are reviewing tickets for a telecom company. Customers are business clients." |
| **Input data** | The content to work on | The ticket text, inside delimiters |
| **Output indicator / format** | Shape of the answer | "Return JSON with keys `issue`, `sentiment`, `priority`." |
| **Role / persona** | Sets the expertise and tone | "Act as a senior network engineer." |
| **Examples** | Show the pattern (few-shot) | 2–3 input → output pairs |
| **Negative prompt** | What to avoid | "Do not include customer names." For image models: "no text, no watermark, no blurry background." |
| **Delimiters** | Separate instructions from data | `"""…"""`, `###`, XML tags such as `<ticket>…</ticket>` |

### Techniques
| Technique | What it is | When to use |
|---|---|---|
| **Zero-shot** | Just the instruction, no examples | Simple, common tasks the model already does well |
| **One-shot (single-shot)** | One example of input → output | Show the format once |
| **Few-shot** | Several examples | Consistent format, classification with custom labels, edge cases. This is **in-context learning**: no training, the weights don't change. |
| **Chain-of-thought (CoT)** | Ask the model to reason step by step before answering ("Think step by step") | Maths, logic, multi-step reasoning, explaining a decision |
| **Prompt templates** | Reusable prompts with placeholders (`{{customer_name}}`, `{{ticket}}`) | Consistency across an app and a team; versioning |
| Others you may see | Role prompting · prompt chaining (output of one prompt feeds the next) · self-consistency (several reasoning paths, majority answer) · ReAct (reason + act, the basis of agents) | |

### Worked mini-example: from zero-shot to a good prompt
- ❌ "Classify this review." → vague labels, inconsistent format.
- ✅ Role + instruction + labels + format + few-shot + delimiters:
```
You are a retail analyst. Classify the review in <review> tags as POSITIVE, NEGATIVE or MIXED.
Answer with the label only.
<example><review>Fast delivery but the box was crushed.</review> MIXED</example>
<example><review>Love it, works perfectly.</review> POSITIVE</example>
<review>{{review_text}}</review>
```

### Benefits and best practices
- **Be specific and concise**: clear task, audience, length and format. Ambiguity → inconsistent output.
- **Give context and examples** rather than long abstract rules.
- **Put instructions and data in separate, delimited sections** (also helps against injection).
- **Break complex tasks into steps** (chaining) or ask for step-by-step reasoning.
- **Experiment and iterate**: test variants against a fixed set of inputs, keep what measurably works (discovery).
- **Use guardrails** (Bedrock Guardrails) for safety rules instead of relying on the prompt alone.
- **Use multiple comments / feedback rounds** to refine output (iterative refinement).
- Benefits: better response quality, consistency, lower cost than fine-tuning, fast iteration with no training.

🎯 Exam signal: "Improve output quality/format **quickly and cheaply, without training**" → prompt engineering (few-shot, templates, clearer instructions). "Responses vary in format" → few-shot examples or an explicit output format. "Model makes reasoning errors on multi-step problems" → chain-of-thought.

### Prompt risks and limitations
| Risk | What happens | Mitigation |
|---|---|---|
| **Prompt injection** | Malicious instructions in the user's input, or hidden in retrieved documents or web pages, override yours ("Ignore previous instructions and…") | Delimit and treat input as data, Bedrock Guardrails (prompt attack filter), least-privilege tools, validate outputs |
| **Hijacking** | The attacker steers the model to a different task or goal (e.g. using your support bot to write malware or ads) | Topic restrictions (denied topics), input validation, monitoring |
| **Jailbreaking** | Prompts crafted to bypass safety rules ("pretend you're an AI with no rules…", role-play, encoding tricks) | Guardrails prompt-attack and content filters, model choice, red-teaming |
| **Poisoning** | Malicious or biased data planted in **training, fine-tuning or RAG data** so the model learns or retrieves it | Curate and govern data sources, access control on the knowledge base, data validation |
| **Exposure / leakage** | The model reveals its system prompt, other users' data, or sensitive training data | Don't put secrets in prompts, PII redaction (Guardrails sensitive-information filters), access control, output filtering |

> [!warning] Trap
> "Add 'never reveal confidential data' to the system prompt" as the *main* defence. A prompt instruction can be overridden. The stronger answers are **controls outside the prompt**: Guardrails, IAM / least privilege, keeping sensitive data out of the model's reach, output filtering. Details are in [[05 Security, Compliance & Governance]].

### Amazon Bedrock Prompt Management
- **Create and store prompts** centrally, with **variables** (`{{variable}}`) filled in at run time, and with the model and inference parameters attached.
- **Versioning:** save immutable **versions**, compare variants side by side, and roll back. Applications reference a specific version, so a prompt change doesn't silently change production.
- **Test and compare** prompt variants against different models and settings before you deploy.
- **Share and reuse** across teams; use the prompts in **Bedrock Flows** (formerly Prompt Flows), which link prompts, knowledge bases, Lambda functions and conditions into a visual workflow.

🎯 Exam signal: "Teams keep copy-pasting prompts, can't track which version is in production, need to test variants and roll back" → **Bedrock Prompt Management**.

---

## 3.3 Training and Fine-Tuning FMs
> Guide: *describe the key elements of training an FM (pre-training, fine-tuning, continuous pre-training, distillation); define fine-tuning methods (instruction tuning, domain adaptation, transfer learning, continuous pre-training); describe how to prepare data to fine-tune an FM (curation, governance, size, labeling, representativeness, RLHF).*

### The key training stages
| Stage | Data | Goal |
|---|---|---|
| **Pre-training** | Huge amounts of **unlabeled** text, images or code (self-supervised: predict the next token) | General language and world knowledge. Done by model providers. |
| **Continued (continuous) pre-training** | Large **unlabeled domain** corpus | Adapt a base model to a domain's vocabulary and style while keeping general ability |
| **Fine-tuning** | Smaller **labeled** dataset (prompt → ideal completion) | Specialize behaviour for a task, format or tone |
| **Alignment (RLHF)** | Human **preference rankings** of model outputs | Make outputs more helpful, honest and harmless |
| **Distillation** | Teacher model outputs | Transfer a large model's skill on a task to a smaller, cheaper model |

### Fine-tuning methods
| Method | What it means |
|---|---|
| **Instruction tuning** | Fine-tune on (instruction, response) examples so the model follows instructions better, e.g. "Summarize this in plain English" → ideal summary |
| **Domain adaptation** | Fine-tune (or continue pre-training) so the model performs well in a specific field: legal, medical, financial |
| **Transfer learning** | Reuse a model trained on one task as the starting point for another, instead of training from scratch. Fine-tuning *is* transfer learning. |
| **Continuous pre-training** | Keep training on new unlabeled domain data (see above) |
| **Parameter-efficient fine-tuning (PEFT)**, e.g. **LoRA** | Train only a small number of extra parameters instead of all the weights: cheaper and faster, with a much smaller model artifact. Recognize the term; you don't need the maths. |
| **Full fine-tuning** | Update all weights: most expensive; risk of **catastrophic forgetting** (losing general skills) |

**RLHF (reinforcement learning from human feedback):** humans rank several model responses → a **reward model** learns those preferences → the FM is optimized with reinforcement learning to produce responses the reward model scores highly. It aligns the model with human values and expectations. On AWS, human feedback and labeling can be collected with **SageMaker Ground Truth** (including Ground Truth Plus).

### Preparing data for fine-tuning
| Factor | Why it matters |
|---|---|
| **Curation** | Remove duplicates, errors, low-quality and irrelevant examples. Quality beats quantity. |
| **Governance** | You must have the right to use the data. Track lineage, handle PII (mask or remove), apply access controls, follow retention rules. |
| **Size** | Enough examples to cover the task (often hundreds to thousands for fine-tuning). Too few → overfitting; more data costs more training. |
| **Labeling** | Accurate, consistent prompt–completion pairs; clear labeling guidelines; human review (Ground Truth) |
| **Representativeness** | Cover the real range of inputs, users, languages and edge cases. Unbalanced data → biased or brittle behaviour. |
| **Format** | Bedrock fine-tuning expects **JSONL** prompt–completion records in **S3**, with training and validation sets |

```mermaid
flowchart LR
  A[Collect data] --> B[Curate and clean]
  B --> C[Govern: rights, PII, lineage]
  C --> D[Label / format JSONL]
  D --> E[Split train / validation]
  E --> F[Fine-tuning job]
  F --> G[Evaluate vs base model]
  G --> H[Provisioned Throughput / deploy]
```

> [!warning] Trap
> "Fine-tune with all of last year's raw chat logs." Without curation, PII handling and checking for representativeness, you teach the model your errors, biases and customers' personal data. Also wrong: continued pre-training with a *labeled* dataset, or fine-tuning with *unlabeled* text. **Labeled → fine-tuning, unlabeled → continued pre-training.**

---

## 3.4 Evaluating FM Performance
> Guide: *determine approaches to evaluate FM performance (human-in-the-loop, benchmark datasets, Amazon Bedrock Model Evaluation); identify relevant metrics (ROUGE, BLEU, BERTScore, LLM-as-a-judge); determine whether an FM meets business objectives; identify approaches to evaluate applications built with FMs (RAG, agents, workflows); identify business-alignment metrics.*

### Evaluation approaches
| Approach | Strength | Weakness |
|---|---|---|
| **Human evaluation (human-in-the-loop)** | Judges subjective quality: helpfulness, tone, brand voice, nuance | Slow, expensive, harder to scale |
| **Benchmark datasets** (standard public test sets, e.g. MMLU-style knowledge tests, or your own "golden" dataset) | Repeatable, comparable across models | Public benchmarks may not match your use case |
| **Automatic metrics** (ROUGE, BLEU, BERTScore, accuracy) | Fast, cheap, scalable | Surface-level; don't capture everything humans care about |
| **LLM-as-a-judge** | Scales human-like judgment (correctness, completeness, harmfulness) | The judge can be biased; check it against human ratings |

### Amazon Bedrock Model Evaluation
| Mode | How it works | Use for |
|---|---|---|
| **Automatic (programmatic)** | Built-in or your own prompt datasets; metrics for **accuracy, robustness and toxicity** across tasks (text generation, summarization, Q&A, classification) | Fast, objective comparison of models |
| **Human-based** | **Your own team** or an **AWS-managed team** rates responses (thumbs, Likert scales, ranking) | Subjective criteria: style, relevance, friendliness |
| **LLM-as-a-judge** | A judge model scores another model's outputs on metrics such as correctness, completeness, helpfulness and harmfulness | Human-like quality checks at scale and lower cost |
| **RAG / Knowledge Base evaluation** | Scores **retrieval** (context relevance, context coverage) and **retrieve-and-generate** (correctness, completeness, **faithfulness**, harmfulness, citation quality) | Evaluating a Knowledge Base end to end |

SageMaker AI also offers FM evaluation (SageMaker Clarify / FMEval) for models hosted outside Bedrock.

### Metrics to recognize
| Metric | Measures | Use for |
|---|---|---|
| **ROUGE** (Recall-Oriented Understudy for Gisting Evaluation) | Overlap of words or n-grams between the generated text and a reference (recall-oriented) | **Summarization** |
| **BLEU** (Bilingual Evaluation Understudy) | n-gram **precision** against reference translations | **Machine translation** |
| **BERTScore** | **Semantic similarity** using embeddings (meaning, not exact words) | When paraphrases should count as correct |
| **Perplexity** | How "surprised" a language model is by text; lower = better language modelling | Comparing language models |
| **Accuracy / F1** | Share of correct answers (classification) | Classification, extractive Q&A |
| **LLM-as-a-judge scores** | Rubric-based quality ratings from a judge model | Open-ended answers |

Memory hook: **R**OUGE = **R**ecall = summa**R**ies; **B**LEU = **B**ilingual = translation; **BERT**Score = meaning.

### Evaluating FM applications: RAG, agents, workflows
| Application | Evaluate | Typical metrics |
|---|---|---|
| **RAG** | Each half separately: did **retrieval** find the right chunks, and did **generation** stay faithful to them? | Context relevance and recall · **faithfulness / groundedness** (no claims beyond the sources) · answer correctness · citation accuracy |
| **Agents** | Did it complete the goal with the right tools, in reasonable steps, safely? | **Task completion rate**, correct tool selection and parameters, number of steps, errors/escalations, latency, cost per task. Use traces to see each reasoning step. |
| **Workflows / chains** | Each step plus the end-to-end output | Per-step accuracy, end-to-end success, latency, failure points |

🎯 Exam signal: "RAG chatbot gives wrong answers. How do you find out why?" → evaluate **retrieval and generation separately**: if the right chunks weren't retrieved, fix chunking, embeddings or data; if they were retrieved but the answer ignored them, fix the prompt or model (faithfulness).

### Does the FM meet business objectives?
Technical scores alone don't justify a deployment. Tie the evaluation to the business goal:

| Business goal | Alignment metric |
|---|---|
| **Productivity** | Time saved per task, tickets handled per agent, documents processed per hour |
| **User engagement** | Active users, session length, return rate, conversation depth |
| **Satisfaction** | **User satisfaction** (CSAT, thumbs up/down), NPS |
| **Effectiveness** | **Task completion rate**, first-contact resolution, deflection rate |
| **Efficiency / cost** | **Cost per interaction**, cost per resolved ticket, ROI |
| **Task engineering** | Is the task well defined and decomposed so success can be measured? |

### Worked mini-example: choosing a model for a support summarizer
1. Build a golden dataset of 300 real tickets with reference summaries written by agents.
2. Run **Bedrock Model Evaluation** (automatic) on 3 candidate models: **ROUGE** for summary overlap, toxicity, robustness.
3. Run **LLM-as-a-judge** or a **human** review on a sample for completeness and tone.
4. Compare **latency and cost per 1,000 tickets**.
5. Pilot the best model and measure **time saved per ticket** and **agent satisfaction**. Pick the model that meets the quality bar at the lowest cost, not the top ROUGE score at three times the price.

> [!warning] Trap
> "Use BLEU to evaluate the summarizer" (BLEU is for translation) · "Rely on a public leaderboard to pick the model" (test on **your** data) · "Accuracy is high, so deploy" without a **business metric** · "Evaluate the RAG bot on final answers only" (you can't tell if retrieval or generation failed).

---

## D3 one-screen summary
| Need | Answer |
|---|---|
| Model knows nothing about our private/current data | **RAG → Bedrock Knowledge Bases** |
| Store and search embeddings | **OpenSearch (Serverless)**, **Aurora / RDS PostgreSQL + pgvector**, **Neptune Analytics** |
| Consistent tone/format, specialized task, labeled examples | **Fine-tuning** (→ Provisioned Throughput to host it in Bedrock) |
| Domain jargon, lots of unlabeled text | **Continued pre-training** |
| Large-model quality, small-model cost | **Distillation** |
| Repeated long prompt prefix | **Prompt caching** |
| More deterministic answers | **Lower temperature / top-p** |
| Take actions, call APIs, multi-step | **Bedrock Agents** (action groups + Lambda) / **AgentCore** |
| Show the pattern without training | **Few-shot prompting** (in-context learning) |
| Multi-step reasoning | **Chain-of-thought** |
| Version, test and share prompts | **Bedrock Prompt Management** |
| Summaries / translation / meaning | **ROUGE / BLEU / BERTScore** |
| Compare models at scale | **Bedrock Model Evaluation** (automatic, human, LLM-as-a-judge, RAG) |
| Prove business value | Task completion, CSAT, cost per interaction, ROI |
