---
tags: [ccar-p, flashcards]
---
# 11 Flashcards
Back: [[00 Home]] · Review: [[15 Premium Cheat Sheet]] · Traps: [[09 Anti-Patterns & Distractors]]

> [!info] Format
> Spaced Repetition plugin: one card per line, question and answer separated by a double colon.
> Grouped by domain in guide order (skills 1.1–7.3). Detail in [[15 Premium Cheat Sheet]]; test yourself in [[12 Practice Exam]].

## Exam format

How many items are on CCAR-P, and how many are scored?::70 items; 60 scored and 10 unscored (not identified)
What item format does CCAR-P use?::Scenario-based multiple-choice; each item states how many responses to select
How long is the CCAR-P exam?::120 minutes (≈ 1 min 43 s per item)
What is the CCAR-P passing score?::Scaled 720 on 100–1,000, criterion-referenced via a standard-setting study (not a raw 72%)
What does CCAR-P cost?::$175 USD per attempt (the price reflects any partner discount)
Are there prerequisites for CCAR-P?::None; CCAR-F is recommended and its scope is assumed knowledge
How long is CCAR-P valid, and how is it renewed?::12 months; on-time renewal is a free non-proctored assessment on Partner Academy; lapsed means full exam at full fee
What are the CCAR-P retake waits?::14 / 30 / 90 days after the 1st / 2nd / 3rd failed attempt; max 4 attempts per rolling 12 months, fee each attempt
Reschedule/cancel deadlines?::OnVUE up to 1 h before; test center up to 48 h before; later changes forfeit the fee
What does the score report show?::Pass/fail, scaled score, and percent-correct per domain (domain % does not decide pass/fail)
How long do you have to appeal?::14 days from notification, or 14 days from the exam date for a result concern
CCAR-P v1.1 domain weights D1–D7?::18 · 13 · 21 · 17 · 16 · 7 · 8
Which domain is heaviest in v1.1?::D3 Integration (21%, ≈ 13 scored items)
What changed from guide v1.0 to v1.1?::Revised objectives, descriptions and sample items; 70 items; D6 dropped to 7%; specific regulations are no longer named, compliance is tested as architectural controls
What artifacts do CCAR-P scenarios present?::Architecture diagrams, configuration files, logs and traces, evaluation results, and code

## D1 · Solution Design & Architecture

Three criteria for delegating a process step to Claude, a human, or both?::Reversibility, stakes and accountability
Which steps stay with humans?::Accountable or irreversible high-stakes decisions (approvals, final sign-off, legal commitments)
What does "collaborative" delegation look like?::Claude drafts or triages, a human reviews and decides
What four stages does an end-to-end architecture review walk?::Input, processing, output, feedback
End-to-end evaluation asks you to identify what?::The component that fails first under the specified load or trust condition
Typical first failure under a trust condition in multi-tenant RAG?::A shared index or vector store with no tenant filter (access-control failure)
Name the four architectural patterns the guide lists.::Workflow, agentic, augmented-LLM, Skills-based
When is a workflow the right pattern?::When the steps and path are predictable and can be coded in advance
When is an augmented LLM enough?::When one model call with retrieval/tools/memory solves the task
When does a Skills-based pattern win?::When reuse across teams and governance of packaged expertise are the binding constraints
When is an agentic pattern justified?::When the path cannot be specified in advance and errors are recoverable
Where do orchestrator/subagent decompositions typically fail?::Task boundaries (overlap or gaps), control flow (no recovery path), result synthesis (unstructured or unattributed results)
What makes a decomposition observable?::Per-subagent traces with correlation IDs and structured results with provenance
What makes a decomposition recoverable?::Local retry of transient errors, propagation of structured errors with partial results, no silent failure
Value pillars for value-based decisions?::Efficiency, transformation, productivity, solution cost, performance SLAs
Value-based decision rule?::Pick the option that maximizes measurable business outcome under the stated cost or SLA ceiling
Four deployment surfaces?::Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry
Three agent runtime options?::Messages API loop, self-hosted Agent SDK or headless Claude Code, Claude Managed Agents
Trade-offs of a cloud-provider surface vs the Anthropic API?::Data stays in your cloud boundary, but features can lag the first-party API and you own the agent runtime and session state
What does Claude Managed Agents give you?::Anthropic hosts and scales the agent loop, session state and a sandbox; you give up some data custody and surface choice

## D2 · Models, Prompting & Context Engineering

Model tier selection rule?::The tier that satisfies all binding latency, cost and quality constraints; explain why each rejected tier fails
Why might the largest model be wrong?::It breaks a latency or cost ceiling even if quality is higher
What three things does a good system prompt revision constrain?::Scope, format and behavior
What is over-constraining?::Rules that suppress legitimate variation (valid alternatives, tone, length) to fix one failure
Observed failure is inconsistent format. Technique?::Structured output (schema) or few-shot examples
Observed failure is ambiguous edge cases. Technique?::Few-shot examples showing the boundary
Observed failure is multi-step reasoning errors. Technique?::Native (adaptive) thinking with a suitable effort level
Prompted reasoning vs native thinking?::Native thinking is model-managed and tunable with effort; don't stack prompted CoT on top
When is zero-shot correct?::Simple, well-specified tasks where extra examples only add tokens
How do you analyse token economics?::Context composition × call volume, plus caching behavior; cut what isn't task-relevant
Cache ordering rule?::Stable content precedes dynamic content (tools → system → messages); breakpoint after the stable prefix
What silently breaks a cache?::Any change in the prefix: timestamps, per-request IDs, reordered tools, edited system prompt
How do Skills help reuse?::Package repeated instructions/assets; only metadata loads until the Skill is needed
Context editing does what?::Clears stale tool results (or thinking) from the conversation
Memory tool does what?::Persists state outside the context window across sessions, retrieved on demand
Compaction does what?::Summarizes earlier context when a long session approaches the limit
How should reasoning effort be allocated?::Per step: low for routine or latency-sensitive steps, higher for hard steps that drive accuracy

## D3 · Integration

Least privilege for agent tools means?::Only the tools and scopes the task needs; read vs write separated; per-subagent tool sets
What is minimal footprint?::The agent touches and holds as little data, access and context as possible
Context-efficient access pattern examples?::Search or filtered query tools, tool search / deferred loading, summaries instead of raw dumps
Credential exposure risks in agent designs?::Secrets in prompts, repos or context; long-lived shared keys; tokens returned in tool output
Privilege escalation risk example?::Agent acting with the user's admin token, or a low-trust subagent able to call high-privilege tools
Mitigations for agent auth posture?::Per-agent identity, short-lived scoped credentials (OAuth, workload identity federation), secrets manager, server-side authorization
Levers for the binding performance constraint?::Retrieval depth, model tier, caching, call pattern
Accuracy binds and latency has headroom. Likely lever?::Reranking or better retrieval, or a stronger tier, if latency stays within limit
Latency binds and accuracy has headroom. Likely lever?::Caching, smaller tier, fewer sequential calls, parallel calls, shallower retrieval
A failure went undetected at scale. What gap is typical?::Only infra metrics; no sampled quality evals, per-segment slicing or tool/subagent error tracking
Three retrieval architectures?::Pre-built RAG pipeline, agentic search with tools, full-corpus context
When full-corpus context?::Small, stable corpus that fits; cache it
When agentic search?::Fast-changing data, exploratory or multi-hop queries, latency tolerance
What is contextual retrieval?::Prepending chunk-specific context before embedding and keyword indexing, usually with reranking
What is a retrieval fallback?::A defined path when retrieval finds nothing relevant (broaden search, agentic search, or "not found")
When MCP?::Reusable integrations shared across clients with discovery and standard auth
When direct API/CLI?::Single consumer, tight latency, simple stateless calls
When agent-to-agent handoff?::The other side is an autonomous agent with its own state, owner and policies
Progressive discovery vs monolithic loading?::Progressive when context demands are large and latency is tolerant; monolithic when small and latency-critical
Retry after timeout duplicates a payment. Fix?::Idempotency key so the tool returns the original result for a repeated request
Four production reliability controls?::Rate-limit handling, retry and backoff, idempotency for side-effecting tools, fallback routing
How should 429s be retried?::Exponential backoff with jitter, honoring retry-after
Why not a prompt to prevent duplicate tool calls?::Not enforceable, and the client retry happens where the model never sees the earlier result

## D4 · Evaluation, Testing & Optimization

Six metric dimensions for coverage gaps?::Accuracy, groundedness, latency, cost, safety, security
What is a grading-target gap?::Grading only the final answer when the failure was in the trajectory, tool calls or citations
What decides a valid evaluation for a decision?::The portion of the business process the decision (model change, prompt change, release gate) must support
Where does the success criterion come from?::The business outcome, not a generic benchmark score
What must the test mix cover?::The deployed distribution (real inputs, segments, edge cases)
Four judge biases the guide names?::Position, verbosity, self-preference, judge drift
Fix for position bias?::Randomize or swap order; score both orders
Fix for verbosity bias?::Length-neutral rubric anchors; penalize unsupported length
Fix for self-preference bias?::Use a judge from a different model, calibrated on human labels
Fix for judge drift?::Pin the judge version; recalibrate against human labels periodically
How do you compare two configs within a budget?::Same cases for both (paired), several trials per case to separate effect from run-to-run variance
Five root-cause classes from traces?::Prompt failure, retrieval failure, hallucination, tool or subagent error, model mismatch
Correct document retrieved, answer contradicts it. Class?::Hallucination / grounding failure (not retrieval)
Relevant document never retrieved. Class?::Retrieval failure
Low cache hit rate in telemetry suggests?::A changing prefix or misplaced breakpoint; fix ordering before other cost levers
Cost optimization rule?::Reduce spend where it concentrates without violating the stated quality floor
Four migration responses?::Pin, re-tune prompts, re-baseline evaluations, or defer
When is "defer" acceptable in a migration?::Only while the deprecation timeline still allows it

## D5 · Governance, Safety & Risk Management

Guardrail placement rule?::On the described misuse path, without degrading the stated legitimate use
Four injection surfaces the guide names?::Retrieved documents, tool results, MCP server responses, third-party Skills
Core injection control principle?::Untrusted content is data, never instruction; enforce outside the model
Concrete injection controls?::Privilege separation, restricted tools after untrusted reads, recipient/domain allowlists, pinned and reviewed Skills/MCP servers
Four risk categories to rank?::Attack surface, failure modes, token and quota exhaustion, dependency and supply-chain risk
How are risks ranked?::By exposure (reachability, likelihood, impact), not by how alarming they sound
Where must a HITL gate sit?::Before irreversible or high-stakes actions
Why not gate every step?::Approvals pile up and stall acceptable-risk paths
Why not a confidence threshold for approval?::Self-reported confidence is not a reliable or deterministic control
Five compliance control families?::Residency/deployment surface, retention/ZDR, PII detection and redaction, audit logging, tenant isolation
ZDR vs residency?::ZDR governs how long data is retained; residency governs where it is processed
Is an audit log preventive?::No, it is detective evidence; prevention needs gates, scopes or redaction
Three bias sources to distinguish?::Data bias, prompt-framing bias, evaluation-design bias
Fix for evaluation-design bias?::Stratified, representative eval sets and corrected labels, not a model change
Fix for prompt-framing bias?::Remove proxies and loaded framing from the prompt

## D6 · Stakeholder Communication & Lifecycle

Examples of unsupportable commitments?::100% accuracy, zero hallucinations, identical output every time, a latency SLA the architecture can't meet
How do you resolve an unsupportable commitment?::Clarify the requirement (measured target, review step) or change the architecture
What does a good ADR make explicit?::The decision, the constraint it answers, the trade-off, residual risk, mitigations, revisit triggers
What must an ADR avoid?::Overstating certainty about model behavior
Typical missing handoff elements?::Runbooks, model version pin and deprecation dates, eval baseline, dependencies and owners, alert ownership, escalation

## D7 · Developer Productivity & Enablement

What can a Claude Code plugin contain?::Skills, hooks, subagents, commands and MCP configuration
How is a plugin distributed?::Through a plugin marketplace
What enforces org-wide controls?::Managed settings (highest precedence; teams can't override)
What stays central vs with teams?::Central: deny rules, allowed MCP servers, required hooks for unattended safety; teams: their own skills, commands, preferences
Six permission modes?::default, acceptEdits, plan, auto, dontAsk, bypassPermissions
What does plan mode do?::Read-only analysis and planning; no edits or commands executed
What does acceptEdits do?::Auto-accepts file edits; other actions still follow the rules
What does dontAsk do?::Never prompts; tools not pre-approved by allow rules are denied
When is bypassPermissions acceptable?::Only in an isolated, disposable environment such as a sandboxed container
How do you run Claude Code in CI?::Headless with -p, explicit allow rules, hooks for policy, structured output
What do hooks provide that prompts don't?::Deterministic enforcement at lifecycle points (e.g. block a tool call before it runs)
Control that preserves human ownership of AI code?::A named human owner with required human review/approval, CODEOWNERS on sensitive paths, tests as gates

## Foundations refresher (CCAR-F assumed)

What drives the agentic loop?::stop_reason: continue on "tool_use", stop on "end_turn"; iteration caps are a safety net only
How do subagents get context?::They start isolated; the coordinator passes everything they need in the prompt
How are subagents spawned in the Agent SDK?::Via the Task tool; the coordinator's allowedTools must include "Task"
How do you run subagents in parallel?::Multiple Task calls in one coordinator response
Prompt vs hook for a must-hold rule?::Hook or programmatic prerequisite (deterministic); prompts and few-shot are probabilistic
What selects which tool the model calls?::The tool description; fix minimal or overlapping descriptions first
Structured MCP tool error fields?::isError, errorCategory (transient, validation, business, permission), isRetryable, a clear message
MCP project vs user scope?::.mcp.json in the repo (shared, secrets via env expansion) vs ~/.claude.json (personal)
CLAUDE.md hierarchy?::User (~/.claude/CLAUDE.md, not shared), project, directory; .claude/rules with paths globs for scattered files
When plan mode vs direct execution?::Plan mode for multi-file or architectural change; direct for small clear fixes
How do you keep a CI run from hanging?::claude -p (print / non-interactive), with JSON output for machine-readable results
What beats "be conservative" in a prompt?::Explicit report/skip criteria plus 2–4 targeted few-shot examples
How do you get guaranteed structure?::A tool or output schema with validation; schemas fix syntax, not semantics
Message Batches economics?::About 50% cheaper, up to 24 h, no SLA; match results by custom_id; latency-tolerant work only
What survives summarization in long cases?::A case-facts block kept outside the summarized history
Valid escalation triggers?::Explicit request for a human, policy gap, no progress; not sentiment or self-reported confidence
Why stratified review?::A high aggregate accuracy can hide weak document types or fields

## Official samples

Sample 1 (D1) answer and lesson?::Cloud marketplace surface; residency is binding; accept feature lag and owning runtime and session state
Sample 1: why is "Anthropic API + ZDR" wrong?::ZDR governs how long data is held, not where it is processed
Sample 1: why is "all satisfied, no trade-off" wrong?::Hosted runtime isn't on every surface and the requirements conflict
Sample 2 (D3) answer and lesson?::Idempotency key on the payment call so retries return the original result
Sample 2: why not longer timeouts and fewer retries?::It reduces how often the race happens but keeps the mechanism
Sample 2: why not batch processing or a prompt instruction?::Batch doesn't fit synchronous side effects or fix duplicates; the model never sees the client retry
Sample 3 (D5) answer and lesson?::Gate only the billing change; constrain email to the address on file; audit log covers reversible contact updates
Sample 3: why not gate the plan only or use a confidence threshold?::Plan gating still delays every request and execution can diverge; self-reported confidence is not a deterministic control
