---
tags: [ccar-p, domain1]
---
# 01 Solution Design & Architecture (18%)
Back: [[00 Home]] · Artifacts: [[08 Artifact Review Playbook]] · Traps: [[09 Anti-Patterns & Distractors]] · Bridge: [[16 Foundations vs Professional]] · Next: [[02 Claude Models, Prompting & Context Engineering]]

**What this domain tests:** whether you can turn a described business process into an architecture that holds under its real constraints, and say *which* constraint decides it. Foundations asked "can you build a coordinator with subagents and gate a refund?" Professional asks "here is a proposed design, a load figure, a trust boundary, a cost ceiling and a residency obligation: which part fails first, which pattern and surface fit, and what trade-off must the client accept?" Six skills, about 11 scored items:
- **1.1 Task Delegation Between Claude and Humans**: Claude / human / collaborative, justified by reversibility, stakes, accountability.
- **1.2 End-to-End Architecture Evaluation**: input → processing → output → feedback; find the component that fails first under load or trust.
- **1.3 Architectural Pattern Selection**: workflow vs agentic vs augmented-LLM vs Skills-based; the delegation boundary each creates.
- **1.4 Orchestrator and Subagent Decomposition**: where boundaries, control flow or synthesis break observability and recovery.
- **1.5 Value-Based Architectural Decisions**: maximize measurable outcome under a cost or SLA ceiling, against value pillars.
- **1.6 Deployment Surface and Agent Runtime Selection**: Anthropic API / Bedrock / Vertex AI / Foundry × Messages API loop / Agent SDK or headless Claude Code / Managed Agents.

> [!info] The D1 reasoning recipe (use it on every stem)
> 1. **Name the binding constraint** (the one requirement that, if violated, makes the design unacceptable: residency, irreversibility, SLA, cost ceiling, access control).
> 2. **Eliminate** every option that violates it, however attractive.
> 3. Among survivors pick the **simplest proportionate design**.
> 4. **State the trade-off** it imposes. An option that claims "all requirements met, no trade-off" is almost always the distractor.

---

## 1.1 Task Delegation Between Claude and Humans
> Guide: *decide which parts of a described business process go to Claude, stay with humans, or are shared, and justify each against reversibility, stakes and accountability.*

### The three assignments
| Assignment | Use when | Typical steps |
|---|---|---|
| **Claude (autonomous)** | Reversible or read-only, low stakes per item, high volume, output verifiable by code or cheap sampling | Classify, extract, summarize, draft, search, route, look up |
| **Collaborative** (Claude proposes, human disposes) | Moderate/high stakes but a human can review a structured summary fast; judgment needed on a minority of cases | Draft-for-approval, triage with human decision, Claude pre-checks + human signs |
| **Human (retained)** | Irreversible high-stakes action, legal/regulatory **accountability that must sit with a named person**, novel policy judgment, relationship-critical moments | Final credit/claim denial, contract signature, clinical decision, termination, regulator correspondence |

### The three justification axes
- **Reversibility**: can the effect be undone cheaply by the system (status update, draft, internal note) or not (money moved, email sent, record deleted, external filing)?
- **Stakes**: blast radius of one error × volume. A small error repeated 10,000 times a day is high stakes even if each item is cheap.
- **Accountability**: who must answer for the decision to a customer, auditor or regulator? A model cannot hold accountability; if a rule or policy names a responsible role, that role keeps the decision (Claude can still prepare it).
- Secondary factors that move items toward Claude: **verifiability** (can a check confirm the output?), **volume**, and **time sensitivity**. Toward humans: **ambiguity with no ground truth**, **novelty**, and **adversarial inputs**.

```mermaid
flowchart TD
  A[Step in the process] --> B{Side effect?}
  B -- none / read-only --> C[Claude]
  B -- yes --> D{Reversible by the system?}
  D -- yes, low stakes --> C
  D -- yes, high stakes --> E[Collaborative: Claude acts, human samples / can undo]
  D -- no --> F{Accountability named in policy or law?}
  F -- yes --> G[Human decides, Claude prepares]
  F -- no --> H[Collaborative: deterministic pre-execution gate]
```

### Worked mini-example: insurance claims intake
| Step | Assignment | Justification |
|---|---|---|
| Read claim, extract fields, attach documents | Claude | Read-only, high volume, schema-validated |
| Check policy coverage against rules | Claude + code | Deterministic rules in code; Claude handles unstructured evidence |
| Flag suspected fraud | Collaborative | Stakes high, signal ambiguous: Claude scores and explains, investigator decides |
| Approve payout under a low threshold | Claude, gated by code | Reversible-ish (clawback), low stakes, threshold enforced in code |
| Deny a claim | Human | Accountability to the customer and regulator; adverse decision must be owned |
| Send customer letter | Claude drafts, template + recipient constrained | Outbound is irreversible; constrain deterministically rather than review every letter |

🎯 Exam signal: "which steps should Claude own?" → read-only / reversible / verifiable go to **Claude**; irreversible-and-accountable go to a **human**, with Claude preparing a structured summary; the rest are **collaborative with a deterministic gate**. Gates are placed by reversibility and stakes (see Sample 3 logic in [[05 Governance, Safety & Risk Management]]), not on every step.

> [!warning] Trap
> "Keep a human on every step to be safe" (stalls throughput, rubber-stamping) and "automate everything; the audit log lets us fix mistakes" (logging is detective, it cannot undo an irreversible effect). Also wrong: "let Claude escalate when it's unsure": self-reported confidence is not a control.

---

## 1.2 End-to-End Architecture Evaluation
> Guide: *judge whether an end-to-end architecture (input, processing, output, feedback) meets stated scalability, maintainability and access-control requirements, and identify the component that fails first under a given load or trust condition.*

### Walk the four stages
| Stage | Scalability question | Maintainability question | Access-control question |
|---|---|---|---|
| **Input** (channels, ingestion, uploads) | Burst absorbed by a bounded queue? | Schema/contract versioned? | Is the caller's identity carried forward, or dropped at the gateway? |
| **Processing** (model calls, tools, retrieval, agents) | Which shared quota (RPM/ITPM/OTPM per model/org) saturates first? Synchronous fan-out? | Prompts and tool schemas versioned, not hardcoded? One place to change the model? | Do tools run with the **user's** permissions or a shared superuser? Is retrieval filtered by ACL? |
| **Output** (responses, writes, notifications) | Downstream system rate limits? | Output schema validated? | Can output reach a recipient/system the user couldn't? |
| **Feedback** (ratings, corrections, eval data, memory) | Storage and labeling throughput | Feeds evals and prompt changes through review? | Can one tenant's feedback/memory influence another's answers? Can users poison it? |

### "Fails first" heuristics
**Under load**, the first component to fail is usually the one that is **shared, synchronous and unbounded**:
- The **org/model rate limit** when every request fans out to N parallel calls (N × peak RPM).
- A **synchronous chain** whose latency adds up past the SLA (p95 of each hop, not the mean).
- A **single vector store / MCP server** with no autoscaling or connection limits.
- **Context growth** in long sessions (cost and latency per turn rise until the window is hit).

**Under a trust condition** (new tenant, external user, untrusted documents), the first failure is the component that **loses the caller's identity** or **mixes trust levels**:
- A retrieval index built from all tenants' documents and filtered only by a prompt instruction.
- A shared service account used by the agent for every user (confused deputy).
- Persistent memory or caches keyed globally instead of per tenant.
- A tool that ingests untrusted content in the same context as a privileged write tool.

### Worked mini-example
Design: web chat → API gateway (API key per app) → one agent with `search_kb`, `get_account`, `update_account` → shared vector index of all customers' tickets → feedback thumbs stored and fed nightly into the index.
- **Load** (10× peak at a sales event): the agent makes ~6 model calls per conversation on one model; the **per-model rate limit** saturates first, before the gateway or index. Fix: queue + backpressure, cache the stable prefix, route simple turns to a smaller tier.
- **Trust** (opening to B2B customers): the **shared vector index** fails first: tickets from tenant A are retrievable for tenant B. Fix: tenant-partitioned index or mandatory metadata filter enforced in the retrieval service, plus per-user authorization on `get_account`. A system-prompt line "only use this customer's tickets" is not access control.
- **Maintainability**: feedback flows straight into the index (no review) → poisoning and drift. Route feedback into the eval set and a reviewed update path.

🎯 Exam signal: "which component fails first when X" → find the **shared, synchronous, unbounded** element for load; the element that **drops caller identity or mixes trust levels** for trust. Reason from the diagram (see [[08 Artifact Review Playbook]]).

---

## 1.3 Architectural Pattern Selection
> Guide: *select among workflow, agentic, augmented-LLM and Skills-based patterns for a use case with stated reuse, governance and risk-profile constraints, and justify the delegation boundary the pattern sets.*

> [!info] Foundations refresher (assumed)
> "Start with the simplest pattern"; the workflow patterns (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer); agentic loop on `stop_reason`; deterministic hooks over prompts for "must always" rules. See CCAR-F vault, *01 Agentic Architecture & Orchestration* and *03 Claude Code Configuration & Workflows* (skills).

### The four patterns and their delegation boundary
| Pattern | What the model decides | What code decides | Fits when | Risks |
|---|---|---|---|---|
| **Augmented LLM** | The content of one response, using retrieval, tools, memory it's given | Everything around the call | Single-turn or short tasks: Q&A over docs, extraction, drafting | Under-powered for multi-step discovery |
| **Workflow** | Content within each predefined step (and sometimes a routing label) | **The path**: steps, order, branches, stop conditions | Predictable steps, auditability, strict governance, fixed SLAs | Brittle on the long tail of unforeseen inputs |
| **Agentic** | **The path itself**: which tool next, when to stop | Budgets, permissions, gates, tool implementations | Open-ended, steps depend on discoveries (research, debugging, investigation) | Cost/latency variance, harder to test, wider blast radius |
| **Skills-based** | When to load a packaged capability and how to apply it | The **package contents** (instructions, scripts, resources), versioned and owned centrally | The same procedure is reused across agents, teams or surfaces; governance wants one reviewed source of truth | Third-party Skills are an injection/supply-chain surface; needs ownership and versioning |

- **Skills-based** is orthogonal to the others: a workflow step or an agent can *use* Skills. It is the right answer when the stem stresses **reuse across many agents/teams** and **central governance of the procedure**, because a Skill is loaded by progressive disclosure (metadata always, body when relevant, files on demand; see [[03 Integration]] 3.7) and updated in one place.
- **Hybrid is normal**: a deterministic workflow with one agentic step for the variable part.

### Mapping constraints to pattern
| Stated constraint | Leans toward |
|---|---|
| "Every case must follow the approved procedure; auditors review the path" | **Workflow** (path in code) |
| "Steps can't be known in advance; investigation depends on findings" | **Agentic**, with budgets and gates |
| "One question, answer from our documents" | **Augmented LLM** (retrieval + citations) |
| "Twelve teams reimplement the same review checklist differently" | **Skills-based** packaging of the procedure |
| "High-risk irreversible action" | Whatever the pattern, the action sits **behind code**, not model discretion |

### Worked mini-example
A bank wants KYC document review across five business units. Steps are fixed by policy (extract → validate → sanction-screen → decide), each unit currently has its own prompts, and compliance wants one reviewed version. → **Workflow** for the path (policy-fixed, auditable), with the extraction-and-validation procedure packaged as a **Skill** shared by the units (reuse + governance). Not agentic: autonomy buys nothing on a fixed path and widens the risk profile. The delegation boundary: Claude decides *field values and discrepancy notes*; code decides *order, thresholds and the sanction decision route*.

🎯 Exam signal: "fixed, auditable steps" → **workflow**; "path depends on discoveries" → **agentic**; "single grounded answer" → **augmented LLM**; "reuse across teams + central governance of a procedure" → **Skills-based**. Always justify by **who decides the path**.

---

## 1.4 Orchestrator and Subagent Decomposition
> Guide: *evaluate a proposed orchestrator/subagent split for a multi-step workload against observability and error-recovery requirements, and find where task boundaries, control flow or result synthesis will fail.*

> [!info] Foundations refresher (assumed)
> Hub-and-spoke: the coordinator owns routing, errors and aggregation; subagents have **isolated context** and get everything in their brief; parallel subagents = several delegation calls in one response; overly narrow decomposition leaves gaps; structured errors with partial results. See CCAR-F vault, *01 Agentic Architecture & Orchestration* (1.2–1.3) and *05 Context Management & Reliability* (5.3).

### Three places a decomposition fails
| Failure locus | What you see in the design or trace | Fix |
|---|---|---|
| **Task boundaries** | Two subagents with overlapping scope (duplicate work, contradictory results); a "parallel" subagent that actually needs another's output; a subagent that needs shared mutable state; decomposition by *step* when the work splits by *source/subtopic* | Partition by independent subtopic/source; make dependencies sequential; keep shared state in the orchestrator or an external store |
| **Control flow** | Subagents calling each other; no per-subagent status; orchestrator retries the **whole run** when one worker fails; no depth/hop/budget limit; side-effecting worker not idempotent | Hub-and-spoke only; per-subagent status + retry of that subagent alone; caps; idempotency keys |
| **Result synthesis** | Free-text results concatenated; provenance lost; conflicts silently averaged; missing worker treated as "nothing found" | Structured result contract (`status`, findings, evidence/sources, coverage, errors); synthesis flags conflicts and gaps explicitly |

### Testing against the two stated requirements
- **Observability**: can an operator answer *which subagent produced this claim, with which input, at what cost, and did it fail?* Requires one trace span per subagent and per handoff, a task ID propagated through all calls, and structured results. Free-text returns and subagent-to-subagent chatter fail this.
- **Error recovery**: can one failed subagent be **retried or replaced alone** without redoing or duplicating the others' side effects? Requires isolated, idempotent units, checkpointed orchestrator state, and an explicit "partial result" path.

### Worked mini-example
Proposal: orchestrator → `research` subagent (web) → passes raw transcript to `analysis` subagent → which calls `writer` subagent directly → writer emails the report to the client.
- **Control flow fails**: analysis calls writer directly (bypasses the orchestrator, invisible in traces, no central error handling).
- **Synthesis fails**: raw transcript handoff loses source attribution and bloats context.
- **Recovery fails**: if the writer errors after sending the email, re-running the chain sends it again (no idempotency, no checkpoint).
- **Security smell**: the web-reading subagent's output flows into a chain that ends in an outbound action. → Route every handoff through the orchestrator with structured results, checkpoint after each, make "send" a separate gated step with an idempotency key.

🎯 Exam signal: "every subagent succeeded but the result is wrong/incomplete" → **boundaries or synthesis**; "can't tell which agent caused it" → **per-subagent spans + structured results**; "one failure restarts everything / duplicates effects" → **isolated retry + checkpoint + idempotency**.

> [!warning] Trap
> "Add a reviewer agent" or "add more subagents" to fix a decomposition problem: more handoffs, same broken contract. Also wrong: a single giant agent as the fix for coordination issues when the stem requires per-step observability.

---

## 1.5 Value-Based Architectural Decisions
> Guide: *select the option that maximizes measurable business outcome under a stated cost or SLA ceiling, weighing competing feature proposals against value pillars: efficiency, transformation, productivity, solution cost, performance SLAs.*

### The value pillars
| Pillar | Measured as (examples) |
|---|---|
| **Efficiency** | Handling time per case, cases per FTE, automation/deflection rate |
| **Transformation** | New capability or revenue line that wasn't possible before |
| **Productivity** | Output per person (e.g. analyst reports per week), time-to-first-draft |
| **Solution cost** | Cost per *completed* task (tokens + infra + human review), not per call |
| **Performance SLAs** | p95 latency, availability, accuracy/quality floor |

### Method
1. Apply the **ceiling as a filter** (cost per month, p95 latency, quality floor). Options above it are out, however valuable.
2. Rank the survivors by the **measurable outcome on the pillar the stem names** (the business's stated priority, not your favorite).
3. Prefer **measurable** gains (backed by a pilot, eval or baseline) over speculative ones.
4. Count **total cost of the outcome**: a cheaper model that doubles human review time may cost more per resolved case.

### Worked mini-example
Support org; ceiling: 1.2× current monthly AI spend, p95 ≤ 4 s. Stated priority: **efficiency** (cases resolved without an agent).
| Proposal | Effect (pilot) | Within ceiling? | Verdict |
|---|---|---|---|
| A. Upgrade every turn to the top tier | +2 pts deflection | Spend 3× → ❌ | Out |
| B. Add order-status tool + retrieval of return policy | +9 pts deflection, p95 3.1 s | ✅ | **Best value** |
| C. Multilingual voice channel | Transformation, new market; not yet measured | ✅ cost, ❌ p95 (voice pipeline) | Out under the stated SLA; propose as a separate phase |
| D. Sentiment dashboard | No effect on deflection | ✅ | Low value for the stated pillar |

🎯 Exam signal: "maximize X under a ceiling of Y" → **filter by Y first, then maximize X with measured evidence**; measure **cost per completed outcome**, and don't pick the impressive feature that serves a pillar the stakeholder didn't prioritize.

> [!warning] Trap
> Choosing the option with the most capability or the best benchmark, ignoring the ceiling; or optimizing token cost per call while total cost per resolved case rises. See [[06 Stakeholder Communication & Lifecycle Management]] for turning this into an ADR.

---

## 1.6 Deployment Surface and Agent Runtime Selection
> Guide: *choose a deployment surface (Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry) and an agent runtime (Messages API loop, self-hosted Agent SDK or headless Claude Code, Claude Managed Agents) under residency, compliance, model-availability and operational-ownership constraints, and justify the trade-offs on latency, feature availability, hosting, session state, sandboxing and data custody.*

### Two independent choices that constrain each other
**Surface** = where inference runs and whose contract, identity, billing and boundary apply. **Runtime** = who runs the agent loop, tools, sandbox and session state.

| Surface | Strengths | Trade-offs |
|---|---|---|
| **Anthropic API** (Claude Developer Platform) | Newest models and features first (betas, server tools, Files, Skills, Managed Agents); one place for platform features | Data processed under Anthropic's terms and infrastructure; residency/ZDR via Anthropic's own options and agreements |
| **Amazon Bedrock** | Inside the AWS boundary: IAM, VPC endpoints/PrivateLink, CloudTrail, existing AWS attestations and commit spend | Feature and model-availability lag on some features; AWS model IDs, quotas and regions; some Anthropic-hosted features absent |
| **Google Vertex AI** | Inside GCP: IAM, VPC Service Controls, regional endpoints, Cloud Audit Logs | Same pattern: feature lag, own quotas/regions/IDs |
| **Microsoft Foundry** | Azure/Entra ID identity, Azure billing and governance tooling | Feature parity and where inference is processed must be verified per offering |

> ⚠️ **Product note:** feature availability per surface changes often (e.g. beta tools, Files, Batch, Skills, Managed Agents, regional/global endpoints). Treat "the cloud surface lags the first-party API and lacks some Anthropic-hosted features" as the stable principle and check the current availability matrix. For Microsoft Foundry in particular, verify whether inference for a given offering runs inside Azure's boundary before using it to satisfy residency.

| Runtime | Hosting & ops | Session state | Sandboxing | Surfaces | Fits when |
|---|---|---|---|---|---|
| **Messages API loop** (your code) | You host everything | You store it | You build it (or none: no code execution) | **All** | Maximum control, simple tool loops, strict boundary, any surface |
| **Self-hosted Agent SDK / headless Claude Code** (`claude -p`) | You host the harness (containers, CI runners) | Local/your storage; resume by session ID | You provide it (container, VM, permission rules) | Can be pointed at Bedrock/Vertex/Foundry as well as the first-party API | You want Claude Code's agent harness (files, shell, subagents, hooks, Skills) inside your boundary |
| **Claude Managed Agents** | **Anthropic hosts** the loop and scaling | **Server-side**, managed | **Managed** sandboxed environments | First-party API (verify) | Platform team does not want to own loop, sandbox or session state, and data may be processed by Anthropic |

> ⚠️ **Product note:** Claude Managed Agents is recent and evolving; assume it is a first-party Anthropic API capability unless current docs list a cloud surface, and check its data-retention eligibility (e.g. whether ZDR applies) before using it in regulated designs.

### The six trade-off dimensions
| Dimension | What changes with the choice |
|---|---|
| **Latency** | Cloud region proximity to your systems; extra hops (gateway, MCP, hosted runtime events); cold starts of self-hosted sandboxes |
| **Feature availability** | First-party API first; cloud surfaces lag; Managed Agents tied to the first-party API |
| **Hosting** | Managed Agents: Anthropic; SDK/Claude Code and Messages loop: you |
| **Session state** | Managed: server-side; SDK: your store/filesystem; Messages loop: entirely yours (the API is stateless) |
| **Sandboxing** | Managed: provided; SDK/Claude Code: you must containerize and set permissions; Messages loop: only if you run code |
| **Data custody** | Who holds inputs, outputs, files, session transcripts and for how long; which boundary and contract cover them |

### Worked example: official Sample 1 (paraphrased)
**Stem:** a financial-services firm builds a contract-analysis assistant. Legal: documents and all model inputs must stay inside the firm's existing cloud boundary, where it already holds residency attestations. Product: adopt new Claude features as soon as released. Platform: prefer Anthropic to host the agent loop so they don't own session state. Which option names the deciding constraint and the trade-off?

1. **Binding constraint:** residency backed by existing attestations is a hard, legal obligation. Product and platform wishes are preferences.
2. **Eliminate:** anything that sends model inputs outside the boundary: the first-party API with a hosted runtime (even with ZDR), and "mirror documents into the cloud but run on the first-party API" (inputs still leave).
3. **Survivor:** the firm's cloud marketplace surface (Bedrock/Vertex/Foundry as applicable).
4. **Trade-off to accept:** feature lag versus the first-party API, and **ownership of the agent runtime and its session state** (self-hosted Agent SDK or a Messages loop in the firm's cloud).

| Option | Verdict | Why |
|---|---|---|
| Cloud surface; residency binding; accept feature lag and owning runtime + session state | ✅ Correct | Satisfies the hard constraint and names the real trade-offs |
| First-party API + hosted runtime; ZDR solves residency | ❌ | **ZDR governs retention, not where data is processed** |
| First-party API for features; mirror docs into the firm's cloud | ❌ | Model inputs still leave the boundary |
| Cloud surface + hosted runtime; "no trade-off" | ❌ | Assumes a hosted runtime exists on every surface; surface choice constrains runtime and features; "no trade-off" is the tell |

### Decision table
| Stem says… | Surface | Runtime |
|---|---|---|
| "Must stay in our AWS/GCP/Azure boundary; attestations exist there" | That cloud | Self-hosted SDK or Messages loop (you own state) |
| "Need newest betas/server tools on day one; no residency constraint" | Anthropic API | Any; Managed Agents if they don't want to run the loop |
| "Team won't operate sandboxes or session stores" | Anthropic API (verify policy) | Managed Agents |
| "Long-running coding/file agent inside our CI" | Any supported | Headless Claude Code / Agent SDK in containers |
| "Simple classification at high volume" | Whichever meets residency/cost | Plain Messages calls (no agent runtime at all) |

🎯 Exam signal: "residency/attestation in our cloud" → **cloud surface, accept feature lag + own runtime/state**; "ZDR" offered as a residency fix → **wrong (retention ≠ location)**; "hosted runtime on a cloud surface, all needs met" → **reject**. Cross-ref compliance controls in [[05 Governance, Safety & Risk Management]].

---

## Common distractors
| Distractor | Why it's wrong | Better answer |
|---|---|---|
| Human approval on every step | Stalls acceptable-risk paths; reviewers rubber-stamp | Gates by reversibility and stakes |
| "Audit log lets us reverse mistakes" for irreversible actions | Detective, not preventive | Pre-execution deterministic gate |
| Prompt instruction as tenant isolation in retrieval | Not access control | Partitioned index / enforced filter |
| Agentic pattern for a fixed, audited procedure | Autonomy adds variance, no benefit | Workflow (+ Skill for reuse) |
| "Add a reviewer agent" to fix a decomposition | More handoffs, same contract bug | Fix boundaries, control flow, structured results |
| Pick the most capable/impressive feature | Ignores ceiling and named pillar | Filter by ceiling, maximize the stated pillar |
| ZDR satisfies data residency | Retention ≠ processing location | Surface inside the boundary |
| "All requirements satisfied, no trade-off" | Requirements in the stem conflict by design | Name the binding constraint and the accepted trade-off |

More in [[09 Anti-Patterns & Distractors]]; what changed from CCAR-F in [[16 Foundations vs Professional]].

## ✅ Self-check
1. Give one step each that should be Claude-owned, collaborative, and human-retained in a loan process, and justify with reversibility, stakes, accountability.
2. In an end-to-end design, what kind of component fails first under load, and what kind fails first when an untrusted tenant is added?
3. What does each of the four patterns leave to the model vs to code? When is "Skills-based" the deciding answer?
4. Name one failure each at the task-boundary, control-flow and synthesis loci of an orchestrator design.
5. A proposal adds the most value but exceeds the cost ceiling by 20%. What do you recommend, and how do you present it?
6. Why is "Anthropic API + Managed Agents + ZDR" wrong for Sample 1, and what two trade-offs does the right answer accept?
→ Practice in [[12 Practice Exam]] · answers in [[13 Exam Answers]].
