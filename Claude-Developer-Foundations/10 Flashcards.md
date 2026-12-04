---
tags: [ccdv-f, flashcards]
---
# 10 Flashcards

> [!info] Format
> Spaced Repetition plugin: one card per line, `Question::Answer`.
> Organized by topic, following the vault's notes.

Back: [[00 Home]]

---

## 01 · Applications & Integration

Which `stop_reason` means "run a tool and reply"?::`tool_use`
What does `stop_reason` `max_tokens` mean?::Output truncated; raise the limit or continue
Where does the system prompt go in the Messages API?::Top-level `system` parameter
Is the Messages API stateful?::No — resend the full history on each request
Why is the API called stateless?::The server keeps no conversation memory; you resend history on each call
Which params are required on `/v1/messages`?::`model`, `max_tokens`, `messages`
Which params are NOT required on `/v1/messages`?::`system`, `temperature`, `tools` (all optional)
Which HTTP errors are retryable?::429, 500, 529 (backoff + jitter); not 400/401/403/404/413
Why do retried writes need idempotency?::A timeout + retry can duplicate the action (e.g. double orders)
Which header do you log for support?::`request-id`
Where to store API keys?::Env vars / secret manager, server-side only
Why never put the API key in the browser?::Anyone can read it; call Claude from your backend proxy
Message Batches: discount and latency?::~50% cheaper, up to 24h, async
Message Batches best for?::Large async jobs with no one waiting (~50% cheaper)
Streaming best for?::Interactive UX: lower perceived latency (time to first token)
Streaming tool input arrives as?::`input_json_delta` partial JSON; parse at block end
Token counting endpoint use?::Size/estimate a prompt before sending it
Files API use?::Upload a doc once, reuse via `file_id` across calls
Get reliable structured output?::Forced tool + JSON schema, validate, retry with error

## 02 · Model Selection & Optimisation

How to choose a model?::Cheapest tier that passes your evals
First lever to cut cost?::Right-size the model, then caching, batching, trimming tokens
Router pattern idea?::Classify difficulty; easy → small model, hard → large model
How to fix stale knowledge?::Tools / search / RAG / context (grounding)
Does temperature 0 guarantee identical output?::No, only more deterministic

### Prompt caching

Cache read price vs base input?::≈ 0.1×
Is cache read always exactly 0.1×?::Most models 0.1×; some (e.g. Opus/Sonnet 5.5) are lower (~0.05×)
Cache write cost vs read cost?::Write ≈ 1.25× (5-min) / 2× (1-hr); read ≈ 0.1×
Cache order of the prefix?::tools → system → messages
What breaks a prompt cache?::Any change in the prefix before the cache breakpoint
Where do dynamic parts go in a cached prompt?::At the end, after the static prefix
Why not put a timestamp at the start of `system`?::It changes every call → constant cache miss

### Extended thinking

When to use extended thinking?::Complex reasoning / math / planning; not simple tasks
Extended thinking budget constraints?::`budget_tokens` ≥ 1024 and < `max_tokens`
Thinking tokens are billed as?::Output tokens (and count toward `max_tokens`)
Thinking on Claude 4.7+/5.x models?::Adaptive: `thinking:{type:"adaptive"}` + `output_config.effort`; `budget_tokens` → 400 error

## 03 · Agents & Workflows

Workflow vs agent?::Workflow = predefined code paths; agent = LLM directs its own loop
Name the 5 workflow patterns::Chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer
Prompt chaining use?::Fixed sequential subtasks with gates
Routing use?::Classify input → specialized handler
Sectioning vs voting?::Sectioning = different subtasks in parallel; voting = same task N times
Orchestrator-workers use?::Subtasks unknown upfront; lead delegates dynamically
Evaluator-optimizer needs?::Clear evaluation criteria
Must-have safeguards on an agent loop?::Max iterations, budget/timeouts, error handling, human gate for risky actions
Agent stuck in a loop: fix?::Max iterations + `is_error` tool_result with an actionable message
Long-running agent context fix?::Compaction/summarization + external memory + checkpoints
Benefit of subagents?::Isolated context (return summaries), parallelism, specialization

## 04 · Tools & MCP

`tool_choice` options?::`auto`, `any`, `tool` (forced), `none`
`tool_choice` `any` means?::Must call some tool (model picks)
`tool_choice` `tool` means?::Must call that specific tool
Where must `tool_result` blocks go?::First in the user message, one per `tool_use_id`
Signal a tool failure to Claude?::`tool_result` with `is_error: true` + actionable message
Vague tool description effect?::Wrong/misused tool; write clear when / when-not / params
MCP three primitives and controllers?::Tools (model), Resources (app), Prompts (user)
MCP transports?::stdio (local), Streamable HTTP (remote)
stdio vs Streamable HTTP?::Local servers vs remote servers

## 05 · Prompt & Context Engineering

What is context rot?::Quality drops as context fills with irrelevant tokens
Long-doc prompt layout?::Documents first, question last, XML tags
Why XML tags in prompts?::Separate instructions, documents, and data clearly
Few-shot tip?::Diverse, representative examples
Prefill use?::Force output start/format (e.g. `{`)

## 06 · Security & Safety

Indirect prompt injection?::Malicious instructions in retrieved/tool content
Best defense against injection?::Defense in depth: treat as data, least privilege, human approval, deterministic guardrails
Treat tool/web output as?::Untrusted data, never instructions
Where to enforce "never refund > $100"?::Deterministic code guardrail + human approval
Model output rendered as HTML?::Untrusted input: sanitize/escape (XSS)
PII best practice?::Minimize/redact before sending; don't log unnecessarily

## 07 · Claude Code

Where to enforce must-never rules in Claude Code?::Hooks (`PreToolUse`) / permission deny rules, not CLAUDE.md
Hooks vs CLAUDE.md?::Hooks/deny rules are deterministic; CLAUDE.md is guidance
Skill file name/location?::`SKILL.md` in `.claude/skills/<name>/`
Skill location?::`.claude/skills/<name>/SKILL.md`
Custom slash command location?::`.claude/commands/*.md`
CLAUDE.md levels?::User, project, subdirectory

## 08 · Eval, Testing & Debugging

LLM-as-judge caveat?::Validate against human labels; use a clear rubric
