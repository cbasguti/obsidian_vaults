---
tags: [aif-c01, domain5]
---
# 05 Security, Compliance & Governance for AI Solutions (14%)
Back: [[00 Home]] · Services: [[06 AWS AI Services Map]] · Traps: [[07 Anti-Patterns & Distractors]] · Next: [[06 AWS AI Services Map]]

**What this domain tests:** whether you know **which AWS service or practice protects, audits or governs** an AI workload, and who is responsible for what. It doesn't ask you to write IAM policies or build a governance framework (both are explicitly out of scope). It asks things like "the company must know who invoked the model and when: which service?" or "which AWS service finds PII in the S3 training data?". Two task statements, about 7 scored items:
- **5.1 Explain methods to secure AI systems**: IAM, encryption, Macie, PrivateLink, shared responsibility, AgentCore Identity and Policy, Guardrails; data lineage; secure data engineering; security and privacy considerations; hallucination detection and grounding.
- **5.2 Recognize governance and compliance regulations for AI systems**: Config, Inspector, Artifact, CloudTrail, Trusted Advisor; data governance strategies; governance processes and frameworks (incl. the **Generative AI Security Scoping Matrix**).

> [!info] The D5 reasoning recipe
> 1. **Is the question about prevention, detection, audit or evidence?** Prevent → IAM, KMS, PrivateLink, Guardrails, Policy in AgentCore. Detect → Macie (sensitive data), Inspector (vulnerabilities), Config (non-compliant configuration), CloudWatch (metrics and alarms). Audit → CloudTrail (who did what). Evidence for auditors → Artifact (AWS's compliance reports).
> 2. **Who owns it?** Under the shared responsibility model, AWS secures the infrastructure and the managed service. **You** own your data, access permissions, configurations, prompts and how you use the outputs.
> 3. Pick the **managed, least-effort** control that meets the need.

---

## 5.1 Securing AI Systems
> Guide: *Identify AWS services and features to secure AI systems; describe source citation and documenting data origins; describe best practices for secure data engineering; describe security and privacy considerations for AI systems; describe hallucination detection methods and grounding techniques.*

### AWS services and features to secure AI systems
| Service / feature | What it protects | Exam cue |
|---|---|---|
| **IAM roles, policies and permissions** | Who (users, apps, services) can call which model, read which data, run which job. Follow **least privilege**; services use **roles**, not long-lived keys | "Restrict which teams can invoke which Bedrock models" |
| **Encryption (AWS KMS)** | Data **at rest** (S3, training data, custom models, knowledge bases) with AWS-managed or **customer-managed keys (CMK)**; **in transit** with TLS | "Company must control and rotate its own keys" |
| **Amazon Macie** | Uses ML to **discover and classify sensitive data (PII)** in **S3** | "Find PII in the training dataset before fine-tuning" |
| **AWS PrivateLink / VPC endpoints** | Private connectivity from your VPC to Bedrock/SageMaker AI **without the public internet** | "Traffic to the model must not traverse the internet" |
| **AWS shared responsibility model** | Splits duties between AWS and you (see below) | "Who is responsible for…?" |
| **Amazon Bedrock AgentCore Identity** | Identity and access for **AI agents**: authenticates users calling an agent and manages the credentials (e.g. OAuth tokens, API keys) agents use to reach tools and third-party services, so you don't hardcode secrets | "Agent must act on behalf of the signed-in user with scoped access" |
| **Policy in AgentCore** | Rules that define **which tools and actions an agent may take, under which conditions**, enforced outside the agent's own reasoning (at the gateway in front of the tools) | "Agent must never issue refunds above $500, whatever the prompt says" |
| **Amazon Bedrock Guardrails** | Filters prompts and responses: harmful content, prompt attacks, denied topics, PII masking, grounding checks (detail in [[04 Guidelines for Responsible AI]]) | "Block prompt injection", "mask PII in responses" |
| **AWS Secrets Manager** | Stores and rotates secrets (DB passwords, API keys) | "Don't hardcode the vector DB password" |
| **Amazon VPC** | Network isolation for training jobs, endpoints and data stores | "Run SageMaker training with no internet access" |

⚠️ Product note: AgentCore Identity and Policy in AgentCore are recent features. Know *what* they're for (agent identity and credential handling; deterministic limits on agent actions), not configuration details.

#### Shared responsibility for AI workloads
| AWS is responsible for (security **of** the cloud) | You are responsible for (security **in** the cloud) |
|---|---|
| Physical data centres, hardware, network | Your **data**: classification, quality, consent, retention |
| The managed service itself (Bedrock, SageMaker AI infrastructure, model hosting) | **IAM**: who can access models and data |
| Patching the service's underlying infrastructure | **Encryption choices** and key management (CMKs) |
| Isolation between customers | **Configuration**: Guardrails, logging, network (VPC, PrivateLink) |
| | **Prompts, application logic and use of outputs** (validating, reviewing, disclosing AI use) |
| | Patching your own EC2 instances, containers and self-hosted models |

- **Your data in Amazon Bedrock**: prompts and completions are **not used to train the base FMs** and **not shared with the model providers**. A fine-tuned model is a **private copy** that only your account can use. Data is encrypted in transit and at rest, and stays in the Region you use (unless you opt into cross-Region inference).
- The more you build yourself (self-hosted model on EC2 vs Bedrock), the **more** responsibility you own. See the Scoping Matrix in 5.2.

🎯 Exam signal: "Who patches the underlying hosts of Bedrock?" → **AWS**. "Who decides which employees may invoke the model?" → **the customer** (IAM). "Is our data used to improve the base model?" → **no**, not in Bedrock.

### Source citation and documenting data origins
- **Source citation**: RAG responses can cite the documents they came from (Bedrock Knowledge Bases returns citations), so users can verify answers. This helps both trust and hallucination detection.
- **Data lineage**: tracking where data came from, how it was transformed and where it's used (which datasets trained which model version). Needed for audits, debugging, reproducibility and IP/consent questions.
- **Data cataloging**: a central inventory of datasets with metadata, owners and classifications. On AWS: **AWS Glue Data Catalog** (technical metadata) with **AWS Lake Formation** (fine-grained access control and governance over the data lake).
- **SageMaker Model Cards**: document the training data, intended use, evaluation and risks for each model version.
- SageMaker AI can also track experiments and model versions (model registry and lineage tracking), which links models back to their data and code.

### Secure data engineering best practices
| Practice | What it means |
|---|---|
| **Assess data quality** | Completeness, accuracy, consistency, timeliness; validate before training (AWS Glue DataBrew helps profile and clean data) |
| **Privacy-enhancing technologies (PETs)** | Anonymization, pseudonymization, **masking/tokenization**, aggregation, **differential privacy**, synthetic data, encryption; remove or mask PII *before* it reaches training or prompts |
| **Data access control** | Least privilege with IAM and Lake Formation; separate environments; audit access |
| **Data integrity** | Make sure data isn't tampered with or **poisoned**: checksums, versioning (S3 Versioning), write controls, trusted sources only |
| **Data minimization** | Collect and keep only what the use case needs |

### Security and privacy considerations for AI systems
| Consideration | Meaning / AWS control |
|---|---|
| **Application security** | Secure the app around the model: input validation, authN/authZ, secure APIs |
| **Threat detection** | Detect malicious activity (e.g. unusual API usage spotted through CloudTrail/CloudWatch) |
| **Vulnerability management** | Scan workloads for known vulnerabilities: **Amazon Inspector** (EC2, container images, Lambda) |
| **Infrastructure protection** | VPC isolation, security groups, PrivateLink, least-privilege roles |
| **Prompt injection** | Malicious instructions in user input or in retrieved content that hijack the model → Guardrails prompt attack filter, separate instructions from data, limit what tools the model can reach |
| **Encryption at rest and in transit** | KMS for storage; TLS for traffic |
| **Data leakage prevention** | Stop the model revealing PII, secrets or other users' data → PII filters, don't put secrets in prompts or training data, tenant isolation in RAG |
| **Output filtering and validation** | Check outputs before use: Guardrails, schema validation, business-rule checks, human review for high stakes |
| **Audit trail and logging for AI interactions** | **CloudTrail** records Bedrock API calls (who, when, which action). **Bedrock model invocation logging** (off by default) records the full **prompts and responses** to **CloudWatch Logs and/or S3**. **CloudWatch** holds metrics and alarms |
| **Toxicity** | Harmful, hateful or abusive outputs → Guardrails content filters, toxicity evaluation |

**Prompt-level attacks to recognize** (also in 3.2, [[03 Applications of Foundation Models]])
- **Prompt injection / hijacking**: input that overrides the system's instructions.
- **Jailbreaking**: tricking the model into ignoring its safety rules (role-play, "hypothetically…").
- **Prompt leaking / exposure**: getting the model to reveal its system prompt or confidential data.
- **Poisoning**: corrupting training, fine-tuning or RAG data so the model learns or retrieves bad behaviour.

### Hallucination detection and grounding
| Technique | How it helps |
|---|---|
| **RAG grounding** | The model answers from retrieved, trusted documents instead of memory (Bedrock Knowledge Bases) |
| **Source citations** | Users and reviewers can check each claim against the source |
| **Contextual grounding checks** (Guardrails) | Score how well the response is supported by the source and block poorly grounded answers |
| **Automated Reasoning checks** (Guardrails) | Check responses against formally encoded rules |
| **Output validation** | Compare against databases, schemas or business rules; ask a second model to verify (LLM-as-a-judge) |
| **Confidence scoring** | Use model or retrieval confidence scores to route low-confidence answers to a human (A2I) or to a "don't know" response |
| **Lower temperature + clear instructions** | "Answer only from the context; say 'I don't know' if it isn't there" reduces made-up content (it doesn't eliminate it) |
| **Human review** | For high-stakes outputs |

> [!warning] Trap
> "Fine-tune the model so it stops hallucinating" or "raise the temperature". Fine-tuning teaches style and tasks, not reliable up-to-date facts, and higher temperature makes outputs *more* random. For factual accuracy on company data the answer is **RAG grounding** plus **grounding checks/citations**.

---

## 5.2 Governance and Compliance
> Guide: *Identify AWS services and features for governance and regulation compliance; describe data governance strategies; describe processes to follow governance protocols.*

### AWS services for governance and compliance
| Service | What it does | Stem keywords → pick it |
|---|---|---|
| **AWS CloudTrail** | Records **API calls and account activity**: who did what, when, from where | "audit", "who invoked / deleted / changed", "API history" |
| **Amazon CloudWatch** | **Metrics, logs, dashboards and alarms** for performance and operations (incl. Bedrock invocation metrics and logs) | "monitor latency / invocations / errors", "alarm when…" |
| **AWS Config** | Records **resource configurations** over time and evaluates them against **rules** (compliance drift) | "is the S3 bucket encrypted?", "configuration history", "continuous compliance" |
| **Amazon Inspector** | Automated **vulnerability scanning** (software CVEs, network exposure) of EC2, container images, Lambda | "vulnerabilities", "CVE", "unpatched" |
| **AWS Artifact** | Self-service portal for **AWS's compliance reports** (SOC, ISO, PCI) and **agreements** (e.g. BAA for HIPAA) | "download SOC 2 report", "evidence of AWS compliance for auditors", "sign a BAA" |
| **AWS Trusted Advisor** | Best-practice **recommendations** across cost, performance, security, fault tolerance and service limits | "recommendations to optimize / improve security posture" |
| **AWS Well-Architected Tool** | Reviews workloads against the Well-Architected Framework; lenses include the **Machine Learning Lens** and a **Generative AI Lens** | "review the architecture against best practices" |
| **Amazon Macie** | Sensitive-data discovery in S3 (governance of PII) | "PII in S3" |
| **AWS Audit Manager** | Continuously collects evidence and maps it to frameworks (incl. a generative AI best-practices framework) | Useful context, but ⚠️ **not on the guide's in-scope list**: prefer the in-scope services above when they fit |

```mermaid
flowchart LR
  Q[What do you need?] --> A{Type}
  A -- Who did what? --> CT[CloudTrail]
  A -- How is it performing? --> CW[CloudWatch]
  A -- Is the config compliant? --> CF[Config]
  A -- Any vulnerabilities? --> IN[Inspector]
  A -- AWS's compliance reports --> AR[Artifact]
  A -- Best-practice recommendations --> TA[Trusted Advisor]
  A -- PII in S3? --> MA[Macie]
```

🎯 Exam signal: CloudTrail = **who / API**. CloudWatch = **performance / metrics / alarms**. Config = **configuration compliance**. Artifact = **AWS's** compliance documents (not *your* compliance status). Inspector = **vulnerabilities**. Trusted Advisor = **recommendations**.

> [!warning] Trap
> Artifact gives you AWS's certifications and reports. It doesn't make *your* workload compliant or monitor it. A service being compliant (e.g. HIPAA-eligible) doesn't make your application compliant either: that's your responsibility.

### Data governance strategies
| Strategy | What it means for AI |
|---|---|
| **Data lifecycle** | Define how data is collected, stored, used, archived (e.g. **S3 Glacier**) and deleted; S3 Lifecycle policies automate this |
| **Logging** | Keep logs of data access and model interactions (CloudTrail, invocation logging) for audits |
| **Residency** | Keep data in required geographic Regions (choose the Region; control cross-Region inference) |
| **Monitoring** | Watch data quality, model performance and drift (CloudWatch, Model Monitor) |
| **Observation** | Visibility into how AI systems behave in production (traces, dashboards, agent observability) |
| **Retention** | Keep data and logs as long as regulation requires and no longer; delete on schedule |
| Also | Classification (Macie), cataloging (Glue Data Catalog), access governance (Lake Formation), data quality, ownership (data stewards) |

### Governance processes and protocols
- **Policies**: acceptable-use policy for AI, data handling, model approval, incident response.
- **Review cadence**: scheduled reviews of models, prompts, guardrails and access (e.g. quarterly), plus reviews triggered by changes or incidents.
- **Review strategies**: risk-based reviews, technical and ethics reviews, red teaming, audits, human evaluation of samples.
- **Governance frameworks**: e.g. the **Generative AI Security Scoping Matrix** (below), NIST AI RMF, ISO/IEC 42001.
- **Transparency standards**: model cards, AI Service Cards, disclosure of AI use to users.
- **Team training requirements**: train staff on responsible AI, security and data handling; define roles (e.g. an AI governance board).

### The Generative AI Security Scoping Matrix (AWS)
AWS's framework classifies a GenAI use case by **how much of the stack you own**. The higher the scope, the more security and governance responsibility you take on.

| Scope | Description | Example | What you control |
|---|---|---|---|
| **1 · Consumer app** | Use a public third-party GenAI service | Employees use a public chatbot | Almost nothing but **usage**: acceptable-use policy, what data people may enter |
| **2 · Enterprise app** | Use a third-party enterprise app with GenAI features, under a business agreement | A SaaS tool with built-in AI features | Contract/terms, data handling settings, user access |
| **3 · Pre-trained models** | Build your own app on an existing FM via API | Your app calls an FM on **Amazon Bedrock** | Your **app, prompts, RAG data, guardrails, IAM**; not the model weights |
| **4 · Fine-tuned models** | Fine-tune an existing FM with your data | A customized Bedrock model | Scope 3 + the **fine-tuning data** and the resulting **custom model** |
| **5 · Self-trained models** | Train a model from scratch on your data | Your own FM built in SageMaker AI | **Everything**: training data, model, infrastructure, evaluation |

- Scopes 1–2 = **buy**; scopes 3–5 = **build**.
- Across all scopes AWS frames the security disciplines as **governance & compliance, legal & privacy, risk management, controls, and resilience**.
- 🎯 Exam signal: "the company fine-tuned a model with customer data" → **Scope 4**, so it owns the governance of that training data and the custom model.

### Regulations and standards (recognition level)
> Context only: the guide no longer names specific regulations. Recognize what each is about; you won't be asked for article numbers.

| Name | What it is |
|---|---|
| **EU AI Act** | EU law that regulates AI by **risk level** (unacceptable, high, limited, minimal), with obligations for high-risk systems and transparency duties |
| **ISO/IEC 42001** | International standard for an **AI management system** (certifiable) |
| **NIST AI RMF** | US voluntary **AI Risk Management Framework**: Govern, Map, Measure, Manage |
| **GDPR** | EU **personal data** protection (consent, rights such as erasure, data residency/transfer rules) |
| **HIPAA** | US law for **health information (PHI)**; on AWS use HIPAA-eligible services and sign a **BAA** (via Artifact) |

---

## Quick recap
| Need | Answer |
|---|---|
| Least-privilege access to models and data | **IAM** roles and policies |
| Customer-controlled encryption keys | **AWS KMS** (CMK) |
| Find PII in S3 | **Macie** |
| Keep traffic off the internet | **PrivateLink** / VPC endpoints |
| Store and rotate secrets | **Secrets Manager** |
| Agent identity and outbound credentials | **AgentCore Identity** |
| Deterministic limits on agent actions | **Policy in AgentCore** |
| Filter prompts/responses, mask PII, block injection | **Bedrock Guardrails** |
| Who called which API | **CloudTrail** |
| Log full prompts and responses | **Bedrock model invocation logging** → CloudWatch Logs / S3 |
| Metrics and alarms | **CloudWatch** |
| Configuration compliance | **Config** |
| Vulnerability scanning | **Inspector** |
| AWS compliance reports, BAA | **Artifact** |
| Best-practice recommendations | **Trusted Advisor** |
| Data catalog / data lake permissions | **Glue Data Catalog** / **Lake Formation** |
| Document a model | **SageMaker Model Cards** |
| Reduce hallucinations | **RAG grounding** + citations + contextual grounding checks |
| Classify how much of a GenAI stack you own | **Generative AI Security Scoping Matrix** |
