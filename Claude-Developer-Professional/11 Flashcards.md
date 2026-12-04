---
tags: [ccdv-p, flashcards]
---
# 11 Flashcards
Back: [[00 Home]]

> [!info] Format
> Spaced Repetition plugin: one card per line, question and answer separated by a double colon.
> Grouped by domain in guide order. Detail in [[15 Premium Cheat Sheet]]; test yourself in [[12 Practice Exam]].

## Exam format

How many items are on CCDV-P, and how many are scored?::70 items; 60 scored and 10 unscored (not identified)
What item types does CCDV-P use?::Scenario-based multiple-choice and multiple-response; each item states how many to select
How long is the CCDV-P exam?::120 minutes (≈ 1 min 40 s per item)
What is the CCDV-P passing score?::Scaled 720 on a 100–1,000 scale, criterion-referenced (not a curve, not a raw %)
What does CCDV-P cost?::$175 USD per attempt
How long is CCDV-P valid, and how is it renewed?::12 months; free, non-proctored renewal assessment before expiry (lapsed means retaking the full exam at full fee)
What are the CCDV-P retake waits?::14 / 30 / 90 days after the 1st / 2nd / 3rd failed attempt
How many CCDV-P attempts are allowed in 12 months?::At most 4 per rolling 12 months, each paid
Are there prerequisites for CCDV-P?::None; Foundations (CCDV-F) is recommended and its scope is assumed knowledge
What does the score report show?::Pass/fail, scaled score, and percent-correct per domain (domain % doesn't decide pass/fail)
Reschedule/cancel deadlines?::OnVUE up to 1 h before; test center up to 48 h before
CCDV-P domain weights D1–D8?::17 · 20 · 12 · 10 · 12 · 8 · 11 · 10

## D1 · Advanced Agent Architecture & Orchestration

What does a supervisor do in a supervisor/worker hierarchy?::Decomposes, delegates, merges results and decides; workers run with isolated context and scoped tools
What should workers return to the supervisor?::Structured summaries against a handoff contract, not raw transcripts
What belongs in an inter-agent handoff contract?::Goal, constraints, output format and the "done" criterion
When do you dispatch subagents in parallel?::When subtasks are independent; dependent subtasks run in sequence
Name common inter-agent failures.::Ambiguous delegation, duplicated work, contradictory results, propagated errors, context lost in handoff, runaway delegation
Where should human approval sit in a multi-agent flow?::At risk points (irreversible, external, high-cost actions), not on every step
What makes a long-running agent durable?::Session state persisted outside the process, checkpoints after each step, resume from the last checkpoint
Why must tools be idempotent in a resumable agent?::A resume may replay a step; idempotency keys prevent duplicate side effects
How does an agent survive a model version change?::Pin the model per session or migrate with evals; keep state portable (history, memory, plan)
Name the layers of an agent memory architecture.::Working context (short term) · summaries/episodes · persistent memory retrieved on demand
When should a running agentic system become a workflow?::When production data shows predictable paths; workflows are cheaper, more reliable and easier to debug
When should a workflow become agentic?::When unpredictable subtasks appear and data shows the workflow failing on them
Agent approaches the context limit. First-line policies?::Compaction (summarize history) and context editing (clear stale tool results)
Information must survive across sessions. Where does it go?::Persistent memory outside the context window, retrieved when needed
How do you change instructions mid-conversation without breaking the cache?::Append the instruction in a new message; don't edit the system prompt or cached prefix
How do you keep a large tool catalog out of the context window?::Tool search / deferred loading so only relevant tools are loaded; scope tools per subagent
What does choosing a harness standard mean for a team?::Picking Agent SDK, Claude Managed Agents or a custom loop, plus reusable pattern standards everyone follows

## D2 · Production Integration, Reliability & Knowledge Grounding

What is the root flaw of a fallback that retries every failure the same way?::One undifferentiated retry path: different stop conditions need different handling
How should a rate-limit or overload error (429/529) be handled?::Exponential backoff with jitter, honor retry-after, circuit breaker, then fallback
How should a `max_tokens` stop be handled?::Raise the output budget or continue the response; retrying repeats the cut
How should a safety refusal be handled?::Route to a safety-handling path (message, escalation, review); don't blindly retry on another model
How should a context-window stop be handled?::Compact or trim, retrieve less, or use a model with a larger window
Which errors should never be retried?::400, 401, 403, 404, 413: fix the request
Why are "more retries" a bad fix for non-transient failures?::They amplify cost and load without changing the outcome
What does a circuit breaker do?::After repeated failures it stops calling for a period and degrades, preventing retry storms
What must you check before a cross-platform fallback (e.g. to a cloud provider)?::Feature parity: model IDs, beta features, quotas and configuration on that platform
How do you find the binding throughput constraint?::Compare request rate, input tokens/min and output tokens/min against limits, and batch economics
What is backpressure?::Bounded queues and concurrency limits that shed or defer load instead of collapsing the service
One tenant consumes everyone's quota. Fix?::Per-tenant quotas and isolation, budgets enforced at the gateway, priority classes
How are remote MCP servers deployed and authenticated?::Streamable HTTP with OAuth and minimal scopes
How do you change an MCP tool schema safely?::Version it; additive/compatible changes; breaking changes get a new version or name plus deprecation
What does a model migration test look for?::Breaking behavior changes on the eval suite: format, tool use, refusals, length
What is progressive rollout?::Shadow → canary → growing % → 100%, with rollback criteria defined in advance
How should prompts be managed?::Versioned like code in a registry, with the version ID on every trace
RAG vs agentic search?::RAG for large stable corpora and cheap fast queries · agentic search for code, fast-changing data and multi-hop questions
Exact IDs, codes or acronyms aren't retrieved. Fix?::Hybrid search (keyword/BM25 + embeddings) plus reranking
List the retrieval diagnosis stages.::Indexed? → retrieved (recall@k)? → ranked well? → fits in context? → used faithfully (groundedness)?
Name three grounding practices.::Source citation, declared uncertainty ("not in the sources"), confidence signals

## D3 · Observability & Production Monitoring

What should a distributed trace of an agent contain?::A span per model call, tool call and subagent, linked by correlation IDs (including the request ID)
How should token and cost metrics be broken down?::Per request, feature, tenant and prompt/model version; input, output, cache read and cache write
How do you diagnose cache performance from telemetry?::Compare cache-read input tokens with cache-creation tokens and uncached input
What fields belong in a structured log event?::Prompt version, model, stop reason, tool, latency, error
How do you configure content capture under zero-data-retention or PII constraints?::Keep metadata; redact or exclude content so observability doesn't break the privacy commitment
What is grounding and reasoning traceability?::Recording which sources were retrieved and cited, and what the agent decided and why
Name typical SLIs for an LLM service.::Availability, error rate, TTFT and total latency p50/p95/p99, max-tokens rate, refusal rate, quality/groundedness, cost per task, cache hit rate, task success
What should alerts fire on?::User-facing symptoms against SLOs (error budget), not raw noise or averages
Why is alerting on averages only a trap?::Averages hide tail latency and failing cohorts or tenants
When is quality drift most likely?::After a model update, prompt change or data change
Head vs tail sampling?::Head: cheap but can miss rare failures · tail: keeps errors and slow traces
What is failure-cohort analysis?::Grouping failures by model, prompt version, tenant, tool, input length or language to expose systemic issues

## D4 · Advanced Debugging & Incident Response

What are the four candidate origins of a production failure?::Model output · agent harness · tools · data (retrieval/context)
How do you debug a non-deterministic failure?::Reproduce over many samples, measure rates, compare cohorts
Give harness-level failure examples.::Mishandled history, parsing errors, broken retry logic, lost state between turns
Why are refusals their own failure class?::Cause may be the prompt, the content or a false positive; each needs a different fix
How do you debug a multi-agent failure?::Per-agent traces; check handoffs for missing context and propagated errors
What are the incident-response steps in order?::Triage → mitigate → communicate → root cause → learn
What do you ask during triage?::Scope, severity, start time, and what changed (deploy, model, prompt, data, provider)
Name mitigation options for an LLM incident.::Roll back prompt or model, feature flag, fallback, throttle traffic
Why mitigate before root cause?::Users are affected now; mitigation limits damage while you investigate
What three outputs close an incident?::Regression eval, new monitoring coverage, blameless postmortem with actions

## D5 · Evaluation Engineering & QA

What is a golden set?::Representative and edge cases with expected outputs
What belongs in a regression suite?::Every past incident and known failure, as a test case
What are behavioral checks?::Format, refusal behavior and tool-use checks independent of task accuracy
What is a CI/CD eval gate?::A release blocker that runs evals on prompt, model or agent changes against pre-defined criteria
Name the retrieval eval metrics.::Precision and recall@k for retrieval; groundedness for the answer
What is suite contamination?::Eval items leaking into prompts or examples, inflating scores
What is suite saturation, and the fix?::Everything passes so the suite no longer discriminates → add harder cases
How do you validate an LLM judge?::Measure agreement against human-labeled data before trusting it
What is position bias, and the fix?::The judge favors one position (often the first) → randomize or swap order and re-measure
Name other judge biases.::Verbosity bias and self-preference bias
What makes a good judge rubric?::Specific criteria with anchors (what a 1 and a 5 look like)
How is inter-rater reliability measured?::Judge–human and human–human agreement (e.g. Cohen's kappa)
How do you handle judge drift across model versions?::Pin the judge version; recalibrate when it changes
Judge agrees with humans barely above chance and gates releases. First action?::Randomize order, re-measure agreement against human labels, withhold gating until acceptable
Why isn't a bigger judge model the first fix?::It doesn't show whether the judge agrees with humans; calibration comes first
Name online quality techniques.::Live-traffic sampling, A/B testing, feedback loops (thumbs, edits, escalations)
Metric for extraction?::Exact match / per-field F1 and schema validity
Metric for open generation?::Calibrated-judge rubric or preference
Metric for agentic tasks?::Task success rate, steps, cost and time per task
Metric for retrieval-grounded answers?::Groundedness, citation accuracy, retrieval precision

## D6 · Cost & Latency Optimization at Scale

How do you model fleet cost?::Usage tokens × price, split into input, output, cache read and cache write, per feature and tenant
What is a model cascade?::Start with a cheaper model, escalate to a larger one on failed validation or low confidence
How should a cacheable prompt be ordered?::Stable content first: tools → system → messages, with deterministic tool order
Typical causes of cache misses?::Changing prefix, non-deterministic tool order, expired TTL, prefix below the minimum length, wrong breakpoints
When is batch the right economics?::Latency-tolerant work: about half price, results within up to 24 h
How do you enforce per-tenant budgets?::Quotas, caps and spend alerts at the gateway
TTFT vs total latency?::TTFT = time until the first token · total = time until the response is complete
Levers for high TTFT?::Streaming, prefix caching, shorter prompt, smaller model
Levers for high total latency?::Parallel tool execution, lower effort, shorter output, smaller model, fewer agent steps
Does streaming reduce total latency?::No, only perceived latency (first visible output)
What does cache checkpointing do for latency?::Cached prefixes skip reprocessing, cutting input processing time

## D7 · Runtime Guardrails & Production Security

Name the layers of a runtime guardrail architecture.::Input/output filters, PII redaction, hook-based policy enforcement, destructive-action prevention, sandboxing, approval gates, refusal handling and safe fallbacks
How should irreversible actions be controlled?::Deterministically outside the model: allowlists, code limits, hooks, approval
What should a sandbox give and withhold?::Grant tool and web access without production credentials or open egress
How do you tune guardrail thresholds?::Measure both false positives and false negatives; set the threshold by risk profile
What is the high-risk combination for tool-using agents?::Private data access + untrusted input + external communication
How do you defuse it?::Remove or gate at least one leg (e.g. recipient allowlist or approval on outbound tools, scoped data access)
Why is a stronger system prompt not enough against injection?::Prompts aren't enforceable security boundaries
Why does logging lose to an allowlist in a "prevent" stem?::Logging detects after the fact; it doesn't stop exfiltration
Why doesn't lowering effort mitigate injection?::The agent keeps the same capabilities and data access
What is tool poisoning?::Malicious or tampered tool descriptions or MCP servers that steer the agent
What is memory poisoning?::Untrusted content written into persistent memory that influences later sessions
Name common exfiltration paths.::Email, URLs carrying data, markdown images, web fetch, write tools
What is secure MCP configuration?::Server allowlist, pinned versions, reviewed tool descriptions, OAuth with minimal scopes
Which OWASP LLM risk covers agents with too many permissions?::Excessive agency
What are the NIST AI RMF core functions?::Govern, Map, Measure, Manage (plus the Generative AI Profile)
What replaces static API keys in production pipelines?::Workload identity federation with short-lived credentials
Whose identity should an agent act under?::Its own agent identity, not a shared account or the user's credentials
What must the audit log record?::Security-relevant agent actions (who/which agent, what, when, on which resource)

## D8 · Agent Fleet Operations for Software Delivery

How do you run many coding agents in parallel safely?::Each in an isolated git worktree, on independent decomposed tasks
What is a sound merge strategy for a fleet?::Partition by code area, integrate sequentially, run integration tests after each merge
Many agents fail the same way. What does it suggest?::A shared cause: environment, dependencies or instructions
Fleet failure modes to watch in telemetry?::Repeated conflicts, duplicated work, shared failures, runaway cost
Generation outpaces human review. What do you add?::Automated verification (tests, linters, types) plus an AI reviewer
How should an AI code reviewer be introduced?::Shadow mode first (comments, no blocking), calibrated against human review, then merge gating
What does designed human oversight mean?::Defining what humans always review (security, architecture, high-risk areas)
Name the three unattended-operation triggers.::Goal-driven, scheduled, and event-driven (e.g. CI/CD incident first response)
What does an unattended agent need?::Checkpoints, notification, escalation to humans, scoped permissions, time and cost caps
How do you run Claude Code headless in a pipeline?::`claude -p "..."` with `--output-format json`
Which settings win in an organization-wide Claude Code rollout?::Managed settings and policies (highest precedence)
What belongs in an enterprise coding-agent configuration?::Managed settings, MCP allowlist, telemetry, gateway routing
What governance applies to shared prompts, Skills and MCP servers?::A quality and safety bar: review, versioning, an owner

## Foundations refresher

What are the required Messages API request fields?::`model`, `max_tokens`, `messages` (`system` is top-level; the API is stateless)
Name the main `stop_reason` values.::`end_turn`, `max_tokens`, `stop_sequence`, `tool_use`, `pause_turn`, `refusal`
Where does a `tool_result` go?::In the next user message, one per `tool_use_id`; parallel results go together
Prompt cache pricing in relative terms?::Writes cost more than base input (about 1.25× for 5 min, 2× for 1 h); reads cost about 0.1×
MCP primitives and who controls them?::Tools (model) · Resources (application) · Prompts (user)
CLAUDE.md vs hooks?::CLAUDE.md guides (probabilistic) · hooks and permissions enforce (deterministic)
