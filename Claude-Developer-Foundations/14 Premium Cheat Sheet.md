---
tags: [ccdv-f, cheatsheet, final-review]
---
# 14 Premium Cheat Sheet — CCDV-F (Developer Foundations) ⭐
Back: [[00 Home]] · Quick facts: [[09 Cheat Sheet]] · [[01 Applications & Integration]] … [[08 Eval Testing Debugging]]

> [!tip] How to use this note (≈ 60–75 min)
> 1. **§1–§3**: format, golden rules and question-stem signals → 15 min
> 2. **§4–§11**: the 8 domains (official numbering). Prioritise by weight: **D2 → D5 → D1 → D6/D8 → D7 → D3/D4** → 40 min
> 3. **§12–§15**: numbers to know cold, practice questions, distractors and checklist → 15 min
> Exam morning: only §2, §3 and §12.

> [!info] Source
> Exam facts and domain weights come from [[00 Home]]; every technical fact comes from notes [[01 Applications & Integration]] … [[09 Cheat Sheet]]. Items marked ✅ were verified against the docs in those notes. Model IDs, prices and limits change: check docs.claude.com before relying on them.

---

## 1. The exam in 30 seconds
| Fact | Value |
|---|---|
| Code | **CCDV-F** — Claude Certified Developer – Foundations |
| Items | **53** |
| Format | Scenario questions with plausible distractors. Some items say **"Choose N"** → pick exactly N |
| Time | **120 min** → ≈ **2 min 15 s per item** |
| Pass mark | **720 / 1000** (≈ 72%) |
| Price | **$125** |

**Exam mindset:** Foundations rewards **building it right**: the right API call, the right access pattern, the right model tier, the simplest pattern that works, and controls placed **in code, not in the prompt**.

**Expected items per domain** (53 × weight):
| # | Domain | Weight | ≈ Items | Detail |
|---|---|---|---|---|
| 1 | Agents & Workflows | 14.7% | **8** | [[03 Agents & Workflows]] |
| 2 | Applications & Integration | **33.1%** | **18** | [[01 Applications & Integration]] |
| 3 | Claude Code | 3.1% | **2** | [[07 Claude Code]] |
| 4 | Eval, Testing & Debugging | 2.6% | **1** | [[08 Eval Testing Debugging]] |
| 5 | Model Selection & Optimisation | 16.8% | **9** | [[02 Model Selection & Optimisation]] |
| 6 | Prompt & Context Engineering | 11.0% | **6** | [[05 Prompt & Context Engineering]] |
| 7 | Security & Safety | 8.1% | **4** | [[06 Security & Safety]] |
| 8 | Tools & MCP | 10.6% | **6** | [[04 Tools & MCP]] |

> Rounded values add up to 54; [[11 Practice Exam]] uses D8 × 5 to total 53.
> D2 + D5 = **≈ 50%**. Add D1 and you have **≈ 65%** of the exam. Claude Code + Eval together are under 6%: know the basics, don't over-study them.

---

## 2. The 14 golden rules of Foundations
1. **The API is stateless.** You own the memory: store history server-side and **resend the full `messages` array** every call.
2. **Always read `stop_reason`.** `max_tokens` = truncated output · `tool_use` = run the tool and reply · `refusal` = handle it. Never parse JSON that was cut off.
3. **Retry only what is transient:** **429, 500, 529** with backoff + jitter, honouring `retry-after`. **Never** retry 400/401/403/404/413: fix the request.
4. **Claude never executes your tools.** It emits `tool_use`; **your code** runs it and returns `tool_result` in the next **user** message (except server tools).
5. **Reliable structured output** = tool with JSON Schema + forced `tool_choice` + validation + retry with the validation error. `temperature: 0` guarantees nothing.
6. **Match the access pattern to who is waiting:** a person live → **streaming** · nobody (bulk, offline) → **Message Batches** · same big prefix every call → **prompt caching** · same docs across calls → **Files API**.
7. **Cheapest/fastest model that passes your evals.** Route easy → small, hard → large. Measure with evals, not vibes.
8. **Static first, dynamic last.** Cacheable prefix (tools → system → messages) at the start; anything that changes goes at the end. Any change in the prefix = cache miss.
9. **Start simple:** single call → workflow → agent, escalating only when measurably needed.
10. **Every agent loop needs limits:** max iterations · token/cost budget · timeouts · error handling with `is_error` · logging.
11. **Must-never rules live in code:** hooks, permissions, allow/deny lists, validation. Prompts and CLAUDE.md are **advisory**.
12. **External content is data, not instructions** (web pages, docs, emails, tool and MCP output). Defence in depth; break the lethal trifecta.
13. **API keys never reach the client.** Backend proxy; keys in env vars or a secret manager; authorisation enforced **outside the model**.
14. **Graders in order:** code-based → LLM-as-judge (rubric, validated against humans) → human.

---

## 3. Question-stem signal → likely answer
| If the scenario says… | Think… |
|---|---|
| "Claude forgets earlier turns", "multiple instances" | **Stateless API** → shared history store, resend full `messages` |
| "response is cut off", "JSON fails to parse on long outputs" | `stop_reason == max_tokens` → **raise the limit / continue** |
| "429", "rate limit", "Black Friday spikes" | **Backoff + jitter**, honour `retry-after`, queue + concurrency cap |
| "400", "invalid request", "401/403" | **Don't retry** → fix the request / key / permission |
| "529 overloaded", "500" | **Retry** with backoff |
| "process millions overnight", "not time-sensitive" | **Message Batches** (~50% cheaper) |
| "users stare at a blank screen", "long answers" | **Streaming** (time-to-first-token) |
| "same 15k-token system prompt every call" | **Prompt caching** on the stable prefix |
| "cache never hits", "timestamp in the system prompt" | **Dynamic content broke the prefix** → move it to the end |
| "must always return this schema" | **Forced tool** + JSON Schema + validate + retry with error |
| "key in the mobile/web app", "obfuscated key" | **Backend proxy**; the key never leaves your server |
| "simple, high-volume classification/extraction/routing" | **Haiku** |
| "Sonnet fails our evals on hard multi-step reasoning" | **Opus and/or extended thinking**, validated with evals |
| "`budget_tokens` rejected with 400 on a 5.5 model" | **Adaptive thinking** + `output_config.effort` ✅ |
| "fixed, known sequence of steps" | **Prompt chaining** (workflow), not an agent |
| "classify then send to specialised handler" | **Routing** |
| "subtasks unknown upfront", "fix this bug in the repo" | **Orchestrator-workers** / agent |
| "generate until it meets clear criteria" | **Evaluator-optimizer** |
| "agent can delete/pay/send" | **Human approval** + least privilege |
| "agent loops forever", "cost explodes" | **Max iterations + budget + timeouts** |
| "Claude picks the wrong one of two similar tools" | **Better tool descriptions** (what, when, when not) / merge or split cleanly |
| "Claude returned several `tool_use` blocks" | **All `tool_result`s together in one user message**, first in content |
| "connect Claude Code to Jira/GitHub for the whole team" | **MCP servers** via `.mcp.json` (`claude mcp add`) |
| "remote MCP server in the company cloud" | **Streamable HTTP + OAuth** with minimal scopes |
| "web page/email contains 'ignore your rules'" | **Untrusted data** → indirect prompt injection defences |
| "Claude Code must never touch `.env`" | **`deny` permission / `PreToolUse` hook**, not CLAUDE.md |
| "always use pnpm" | **CLAUDE.md** |
| "reusable procedure / team template" | **Skill** or slash command |
| "chatbot gets worse after 200 messages" | **Context rot** → summarise/compact old turns, retrieve only what's needed |
| "5,000-document knowledge base" | **RAG** (retrieve relevant chunks), don't paste everything |
| "model output goes into SQL/shell/HTML" | **Validate + sanitise**; never execute or render blindly |
| "we switched model to save money" | **Run the eval set before and after** |
| "intermittent bug" | **Multiple samples, measure rates** (non-determinism) |

---

## 4. Domain 1 — Agents & Workflows (14.7%)
**Covers:** workflow vs agent · workflow patterns · the agent loop and its safeguards · design principles · failure modes. Detail: [[03 Agents & Workflows]]

### 4.1 Workflow vs agent
| | Workflow | Agent |
|---|---|---|
| Who directs | **Predefined code paths** | The LLM, **dynamically**, in a loop |
| Strengths | Predictable, cheaper, easier to debug | Flexible for open-ended tasks |
| Costs | Less flexible | Costlier, riskier |
| Rule | **Default.** Start here | Only when measurably needed |

### 4.2 Workflow patterns
| Pattern | When | Example |
|---|---|---|
| **Prompt chaining** | Fixed sequential subtasks; gate between steps | Extract → validate → record invoices |
| **Routing** | Classify input → specialised handler/model | Billing vs technical vs sales support |
| **Parallelisation – sectioning** | Independent subtasks run concurrently | Contract reviewed for legal, financial and privacy risk at once |
| **Parallelisation – voting** | Same task N times for confidence | Critical classification where an error is expensive |
| **Orchestrator-workers** | Subtasks not known upfront; lead delegates | "Fix this bug in the repo" |
| **Evaluator-optimizer** | Generate → critique → refine with clear criteria | Rewrite until style criteria are met |

### 4.3 The agent loop
```
while not done:
    response = claude(messages, tools)
    if stop_reason == "end_turn": break
    if stop_reason == "tool_use":
        results = [run(t) for t in tool_use_blocks]
        messages += [assistant(response), user(tool_results)]
```
- **Must have:** max iterations/turns · token/cost budget · timeouts · errors returned as `tool_result` with `is_error` · logging.
- **Environment feedback each step** (tool output, test results) is ground truth and lets the agent self-correct.

### 4.4 Design principles
- Simplicity · transparency (show the plan) · well-designed tool interface (ACI).
- **Human-in-the-loop** gates for destructive, irreversible or costly actions.
- **Subagents:** isolate context (return **summaries**, not raw dumps), parallelise, specialise with their own tools/prompt.
- Long-running context: compaction/summarisation, external memory (files/notes), checkpoints.
- Sandbox execution; least-privilege tool access.
- **Claude Agent SDK** (Python/TS): loop, tools, permissions, subagents, MCP and hooks out of the box.

**Failure modes:** runaway loops · context bloat · tool misuse from vague descriptions · compounding errors · prompt injection via tool results · unbounded cost.

⚠️ **Traps:** multi-agent "always" · loop with no iteration/cost cap · agent decides alone to delete/pay/send · raw subagent output dumped into the main context · treating tool results (web, files) as instructions.

---

## 5. Domain 2 — Applications & Integration (33.1%) 🔥
**Covers:** Messages API · access patterns · errors and reliability · software engineering foundations · application design · structured output. Detail: [[01 Applications & Integration]]

### 5.1 Messages API essentials
| Item | What to know |
|---|---|
| Endpoint | `POST /v1/messages` · headers `x-api-key`, `anthropic-version`, `content-type` |
| Required | **`model`, `max_tokens`, `messages`** |
| `system` | **Top-level parameter**, not a message role |
| `messages` | Alternate `user` / `assistant` · **stateless**: resend full history every call |
| Content blocks | `text` · `image` · `document` · `tool_use` · `tool_result` · `thinking` |
| Response | `content[]` · `stop_reason` · `usage` (input/output/cache tokens) · `id` |
| Prefill | End `messages` with a partial `assistant` turn (e.g. `{`) to steer format |
| Sampling | `temperature` (0 = more deterministic, **not guaranteed**) · `top_p` · `top_k`. Tune temperature **or** `top_p`, not both |

### 5.2 `stop_reason`
| Value | Meaning | Your move |
|---|---|---|
| `end_turn` | Finished normally | Show the answer |
| `max_tokens` | **Truncated** | Raise the limit or continue; don't parse cut JSON |
| `stop_sequence` | Hit a stop sequence | Expected cut |
| `tool_use` | Wants a tool | Run it, return `tool_result` |
| `pause_turn` | Server tool turn paused | Resume the turn |
| `refusal` | Model declined | Handle the refusal |

### 5.3 Access patterns
| Need | Use |
|---|---|
| Interactive UX / long outputs | **Streaming** (SSE) |
| Offline bulk, not time-sensitive | **Message Batches**: ~50% cheaper · up to 24 h (most finish in < 1 h) · max **100,000 requests or 256 MB** per batch · `custom_id` · JSONL results ✅ |
| Repeated big prefix | **Prompt caching** |
| Reuse docs/images across calls | **Files API** |
| Size a prompt before sending | **Token counting** endpoint |

**Streaming events:** `message_start` → `content_block_start` → `content_block_delta` (`text_delta` / `input_json_delta` / `thinking_delta`) → `content_block_stop` → `message_delta` (stop_reason, usage) → `message_stop`.
Tool input arrives as **partial JSON**: accumulate, parse at block stop.

### 5.4 Errors & reliability
| Code | Meaning | Retry? |
|---|---|---|
| 400 | Invalid request | **No** – fix it |
| 401 | Bad API key | No |
| 403 | Permission | No |
| 404 | Not found | No |
| 413 | Too large | No – shrink |
| **429** | Rate limit | **Yes** – honour `retry-after`, backoff + jitter ✅ (a 429 from a *monthly spend cap* has no `retry-after` and waiting won't fix it) |
| **500** | Server error | **Yes** |
| **529** | Overloaded | **Yes** |
- Official SDKs **auto-retry 2 times by default** with backoff; timeout and `max_retries` are configurable.
- Log the **`request-id`** response header for support and debugging.
- Streaming: errors can arrive **mid-stream** → handle partial output.

### 5.5 Engineering foundations
- REST/JSON, HTTP status semantics, async/concurrency, **idempotency** for retried writes (retries must not duplicate orders).
- Config via env vars / secret manager; **never hardcode or ship keys to the client/browser** → proxy via backend.
- Rate-limit handling: queue, backoff, concurrency caps.
- Git, tests, CI, structured logging, tracing, observability (tokens, latency, cost per request).
- JSON Schema for tool inputs and structured outputs.

### 5.6 Application design checklist
1. Requirements (latency, cost, accuracy, safety, volume)
2. Pattern: single call → chain/workflow → agent (escalate only if needed)
3. Session/state: store history server-side; truncate/summarise old turns
4. Stream for UX; batch for offline
5. Validate outputs; fallback + retry
6. Secrets, PII, injection defences
7. Monitor cost/latency/errors; eval set in CI

### 5.7 Structured output
Define a **tool with JSON Schema** + `tool_choice` forcing it → parse `tool_use.input` → validate (pydantic/zod) → on failure, **retry with the validation error appended**. Prefill is the lighter alternative.

| Scenario | Decision |
|---|---|
| Customer-support chat on a website | Backend proxy + streaming + history in a DB |
| Label 2 million reviews tonight | Batch API + Haiku |
| Legal bot querying the same 100-page contract | Files API + prompt caching |
| Checkout that creates orders after tool use | Idempotency keys |
| 429 spikes on Black Friday | Queue + concurrency cap + backoff with jitter |

⚠️ **Traps:** key in the frontend "obfuscated" · retrying a 400 · `system` as a role in `messages` · "temperature 0 guarantees valid JSON" · ignoring `max_tokens` and parsing cut JSON · streaming for bulk offline work.

---

## 6. Domain 3 — Claude Code (3.1%)
**Covers:** configuration layers, extension points, sessions and CI use. Detail: [[07 Claude Code]]

| Feature | Key facts |
|---|---|
| **CLAUDE.md** | Persistent project instructions loaded each session. Hierarchy: user `~/.claude/CLAUDE.md` → project `./CLAUDE.md` (commit it) → subdirectory files. Keep concise; edit with `#` or `/memory`; supports `@imports` |
| **Slash commands** | Built-ins: `/clear`, `/compact`, `/memory`, `/mcp`, `/agents`, `/init`, `/resume`… · custom = markdown in `.claude/commands/` (project) or `~/.claude/commands/` (user) |
| **Skills** | Folder with `SKILL.md` (+ scripts/resources) in `.claude/skills/`; loaded **on demand** when the description matches (progressive disclosure) |
| **Subagents** | `.claude/agents/*.md`, own system prompt, tools and **separate context** |
| **Hooks** | Shell commands on lifecycle events (`PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop`, `SessionStart`…) in `settings.json`; **deterministic** |
| **Permissions** | allow / ask / deny rules; modes incl. **plan mode** (read-only planning) and accept-edits |
| **Sessions** | `--continue` / `--resume` · `/clear` resets context · `/compact` summarises |
| **Headless / CI** | `claude -p "prompt"` (+ `--output-format json`) |
| **MCP** | `claude mcp add …` · `.mcp.json` for team-shared servers |
| **Settings precedence** | enterprise > local > project > user (verify in docs) |

**Where does it go?**
| Need | Put it in |
|---|---|
| Always-true guidance ("always use pnpm") | **CLAUDE.md** |
| Reusable procedure / template | **Skill** or slash command |
| Must be enforced ("never read `.env`", block `rm -rf`) | **Hook** (`PreToolUse`) or **`deny` permission** |
| Isolate heavy work (scan 40 files) | **Subagent** |

⚠️ **Traps:** believing CLAUDE.md *enforces* rules · a giant CLAUDE.md · mixing up `.claude/commands/` and `.claude/skills/<name>/SKILL.md`.

---

## 7. Domain 4 — Eval, Testing & Debugging (2.6%)
**Covers:** evals, graders, testing non-determinism, debugging and recovery. Detail: [[08 Eval Testing Debugging]]

- **Evals:** representative + edge-case test set with expected outputs; run on **every prompt/model change** (regression).
- **Graders, in order:** **code-based** (exact / regex / schema: cheapest, best) → **LLM-as-judge** (specific rubric, ideally a different/stronger model, **validated against human labels**) → human.
- **Non-determinism:** run multiple samples and measure **rates**.
- Unit-test tools and parsers; mock the API in CI; integration tests with real calls on a small set.

| Debug checklist | Common bugs |
|---|---|
| 1. Log full request/response + `request-id` | Truncated output (`max_tokens`) |
| 2. Check `stop_reason` | Malformed JSON |
| 3. Check `usage` (context full?) | `tool_result` missing / misordered |
| 4. Inspect `tool_use` inputs ↔ `tool_result` pairing | History not resent |
| 5. Reproduce with temperature 0 | Infinite agent loop |
| 6. Bisect prompt changes | Cache miss from a changing prefix |
| 7. Look for context overflow/drift | Stale system prompt |

- **Recovery:** retry transient errors with backoff · validate + retry malformed output · fallback model · graceful degradation · circuit breaker · max-iteration caps.
- **Observability:** trace each step (prompt, tool calls, latency, tokens, cost).

⚠️ **Traps:** evaluating with 1–2 examples "that look fine" · LLM judge with no rubric or human validation · only happy-path cases · not logging prompts/tokens/latency/cost.

---

## 8. Domain 5 — Model Selection & Optimisation (16.8%) 🔥
**Covers:** LLM fundamentals · model tiers · extended thinking · cost levers · prompt caching · latency levers. Detail: [[02 Model Selection & Optimisation]]

### 8.1 LLM fundamentals
- **Token** ≈ 4 characters of English; billed per input and output token; **output costs more** than input.
- **Context window** = input + output must fit; exceeding it → error/truncation.
- Sampling is non-deterministic; temperature 0 ≠ identical outputs.
- Models **hallucinate** → ground with context, tools, citations, validation.
- **Training cutoff** → use tools/search/RAG for fresh data (the model doesn't update itself).

### 8.2 Tiers
| Tier | Use |
|---|---|
| **Haiku** | Fastest/cheapest: classification, routing, extraction, high volume, sub-agents |
| **Sonnet** | Balanced default: most apps, coding, agents |
| **Opus** | Hardest reasoning, complex multi-step, highest quality |
| Mythos / Fable class | Top tier ✅ — just know they exist |
- ✅ IDs: `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5` · **1M-token** context window · **128K** max output.
- Prices per M tokens (input/output): Haiku from $0.10/$0.50 · Sonnet $2/$10 · Opus $4/$20 (⚠️ change; check the pricing page).
- **Decision rule:** meet the quality bar with the **cheapest/fastest** tier, measured with evals. **Router pattern:** easy → small model, hard → large.

### 8.3 Extended thinking
| Models | Syntax |
|---|---|
| **4.7 and later (incl. 5.5)** ✅ | `thinking: {"type": "adaptive"}` + `output_config: {"effort": ...}` (low / medium / high / xhigh / max). No token budget; `max_tokens` is still the hard cap. `type: "enabled"` + `budget_tokens` is **rejected with 400** |
| Sonnet/Opus 4.5 and 4.6 (deprecated in 4.6) | `thinking: {type: "enabled", budget_tokens: N}` with **N ≥ 1024 and < `max_tokens`** (classic rule, likely on the exam) |
- Use for complex reasoning, maths, planning, complex code. **Not** for FAQs, simple classification or extraction.
- Thinking tokens are **billed as output** and count within `max_tokens`.
- With tool use, pass thinking blocks back **unmodified** in the loop.

### 8.4 Cost levers (in order)
1. **Right-size the model**
2. **Prompt caching** on the stable prefix
3. **Batch API** (~50% off for async work)
4. Trim prompts (concise system, fewer examples, summarise history, retrieve instead of stuffing)
5. Sensible `max_tokens`; ask for concise output
6. App-side cache for repeated identical queries
7. Monitor `usage` per request

### 8.5 Prompt caching
| Item | Value |
|---|---|
| Syntax | `cache_control: {"type": "ephemeral"}` at the end of the stable prefix |
| Prefix order | **tools → system → messages** · static first, dynamic last |
| Cache write | ≈ **1.25×** input price (5-min TTL) · ≈ **2×** (1-hour TTL) ✅ |
| Cache read | ≈ **0.1×** input on most models; **varies by model** (≈ 0.05× on Opus 5.5 and Sonnet 5.5) ✅ → exam: "read ≈ 10% of input (or less)" |
| Miss | **Any** change in the prefix (even a date inside the system prompt) |
| Other | Minimum cacheable length applies · check `cache_creation_input_tokens` vs `cache_read_input_tokens` in `usage` |

### 8.6 Latency levers
Smaller model · **streaming** (time-to-first-token) · shorter output · caching · parallel independent calls.

| Scenario | Decision |
|---|---|
| Moderate 10 M comments/day | Haiku (+ Batch if not real-time) |
| Daily IDE coding assistant | Sonnet |
| Multi-step contract review that fails on Sonnet | Opus / extended thinking, validated with evals |
| 15k-token system prompt repeated every call | Prompt caching |
| 30% trivial / 70% complex queries | Router: Haiku/Sonnet by difficulty |
| Outdated answers about the news | Search tool / RAG |

⚠️ **Traps:** "always use the biggest model to be safe" · "temperature 0 = identical answers / zero hallucination" · `budget_tokens` < 1024 or ≥ `max_tokens` · timestamp or session ID at the **start** of the system prompt · cutting evals to save money · forgetting thinking tokens bill as output.

---

## 9. Domain 6 — Prompt & Context Engineering (11.0%)
**Covers:** prompting techniques · context management · output handling. Detail: [[05 Prompt & Context Engineering]]

### 9.1 Prompting techniques
| Technique | Key point |
|---|---|
| Clear & direct | Context, purpose, audience, success criteria |
| **XML tags** | Separate instructions / documents / examples / input |
| **Multishot** | **3–5** diverse, relevant examples in `<example>` tags |
| Role | Via the `system` prompt |
| Chain of thought | Ask to think before answering, or extended thinking |
| **Prefill** | Force format (e.g. start with `{`); stop sequences to cut |
| **Long context** | **Long docs first, question last**; ask to quote relevant parts first |
| Positive instructions | Say what **to do**, not only what not to do |
| Chaining | Split complex tasks into smaller prompts |
| Process | Iterate with evals; **version prompts like code** |

### 9.2 Context management
- Context is finite and degrades (**context rot / drift**): more irrelevant tokens → worse focus.
- **Strategies:** trim · **summarise/compact** old turns · sliding window · **retrieve (RAG)** only what's needed · **external memory** (files/DB) · **sub-agents** for isolation · tool-result clearing.
- Stable instructions at the start (cache-friendly); don't bury critical constraints; restate them in long conversations.
- **Ground** answers in provided docs; allow "I don't know"; request **citations/quotes** to cut hallucination.

### 9.3 Output handling
- Never trust blindly: **parse + validate** (schema) + **sanitise** before downstream use (SQL, shell, HTML).
- Force structure via tool + `tool_choice`, or prefill.
- On invalid output → retry with the error message; **cap retries**.
- Check `stop_reason` for truncation.
- Treat output as untrusted when rendering (XSS) or executing.

| Scenario | Solution |
|---|---|
| 200-message chatbot getting clumsy | Summarise/compact old turns |
| 5,000-document knowledge base | RAG, not paste-everything |
| Inconsistent output format | Few-shot examples + explicit format (or tool with schema) |
| Invented answer about a policy | Ask for verbatim quotes; allow "I don't know" |
| Pipeline turns output into SQL | Validate and parameterise; never execute blindly |

⚠️ **Traps:** only "don't do X" · pasting **all** documents "just in case" · question first, document last in long contexts · model output straight into SQL/shell/HTML · unversioned, unevaluated prompts.

---

## 10. Domain 7 — Security & Safety (8.1%)
**Covers:** prompt injection · guardrails · identity, secrets and data. Detail: [[06 Security & Safety]]

### 10.1 Prompt injection
- **Direct:** user input tries to override instructions.
- **Indirect:** malicious instructions hidden in retrieved docs, web pages, emails, tool/MCP output ← **the big agent risk**.
- No prompt-only fix → **defence in depth**:
  1. Treat external content as **data**; delimit with XML tags; state it must not be followed as instructions
  2. **Least privilege** tools/permissions/scopes
  3. **Human approval** for sensitive/irreversible actions
  4. **Deterministic guardrails in code/hooks** (allow/deny lists, validation)
  5. Output validation/filtering; sandboxed execution
  6. Limit the **lethal trifecta**
  7. Monitor/log, rate-limit, red-team

> **Lethal trifecta:** (1) private data + (2) untrusted content + (3) external communication/exfiltration in the same agent. **Remove at least one.**

### 10.2 Guardrails
- **Input screening:** small model (e.g. Haiku) as classifier / moderation.
- **Output checks:** PII, policy, schema.
- **Claude Code hooks:** `PreToolUse` can **block** a tool call deterministically → use for must-never rules, not CLAUDE.md text.
- **Jailbreak mitigation:** clear scope in the system prompt + screening + monitoring.

### 10.3 Identity, secrets, data
| Topic | Rule |
|---|---|
| API keys | Env vars / secret manager; **never in code, repo, client, logs or prompts**; rotate; per-environment keys; workspaces for isolation |
| Browser/mobile apps | **Backend proxy**; authenticate your own users |
| Authorisation | Per-user, enforced **outside the model** |
| PII | Minimise, redact/mask before sending, don't log, retention policy |
| MCP / OAuth | Scoped, short-lived tokens |
| Audit | Log tool calls |

**Principle:** the model is an **untrusted component**. Authorisation, validation and control of irreversible actions live in **your code**.

⚠️ **Traps:** "tell the system prompt to ignore malicious instructions" (useful but **insufficient**) · trusting tool/MCP/web content · letting the model decide access · keys in repos, logs or prompts · an agent with every permission "so it doesn't get stuck".

---

## 11. Domain 8 — Tools & MCP (10.6%)
**Covers:** client tool use · tool design · MCP architecture, primitives and transports. Detail: [[04 Tools & MCP]]

### 11.1 Tool use flow
1. Request with `tools` (each: `name`, `description`, `input_schema`)
2. Claude returns a `tool_use` block (`id`, `name`, `input`) with `stop_reason: tool_use`
3. **Your code executes** it
4. Send a **user** message with `tool_result` (`tool_use_id`, `content`, optional `is_error: true`)
5. Claude continues

- `tool_result` blocks go **first** in the user content, matching **every** `tool_use_id`.
- **Parallel tool calls:** several `tool_use` blocks in one turn → return **all results in one user message**.
- **Server tools** (web search, code execution, etc.) run on Anthropic's side: no client execution.
- Errors: return `is_error` with an **actionable** message so Claude can recover.

| `tool_choice` | Effect |
|---|---|
| `auto` | Default: Claude decides |
| `any` | Must use **some** tool |
| `tool` | Force a **specific** tool (structured output) |
| `none` | No tools |

### 11.2 Good tool design
- Descriptive name + **detailed description** (what, when, when not, params, caveats) = **#1 lever** for correct use.
- Narrow, unambiguous params; enums; required vs optional; examples.
- Return concise, relevant data (no giant dumps); stable IDs; helpful errors.
- **Few well-scoped tools > many overlapping ones.**
- Validate inputs server-side; never trust model-supplied args blindly.

### 11.3 MCP (Model Context Protocol)
Open standard connecting AI apps to tools and data. **Client ↔ server** (the host app contains the client). JSON-RPC 2.0 messages; capability negotiation at init.

| Primitive | Controlled by | Example |
|---|---|---|
| **Tools** | The **model** | `create_ticket` |
| **Resources** | The **app** | `file:///docs/policies.md` (data by URI) |
| **Prompts** | The **user** | `/review-code` template |

| Transport | Use |
|---|---|
| **stdio** | Local process |
| **Streamable HTTP** | Remote (replaced the older HTTP+SSE); OAuth, least-privilege scopes |

- Build servers with official SDKs (Python **`FastMCP`**, TypeScript).
- **Treat server/tool output as untrusted.** Beware tool-description poisoning and too many tools bloating context.
- MCP ≠ app-side API client: it's a **standard, reusable, discoverable** interface any compliant client can use.
- Claude Code: `claude mcp add`, project `.mcp.json` · Messages API: **MCP connector** (`mcp_servers` param).

⚠️ **Traps:** thinking Claude *executes* the tool · `tool_result` in an assistant message or out of order · many overlapping tools · trusting model-generated args · mixing up who controls each MCP primitive.

---

## 12. Numbers & syntax to know cold
| Topic | Value |
|---|---|
| Exam | **53** items · **120** min · pass **720/1000** · **$125** |
| Required params | `model`, `max_tokens`, `messages` (`system` is top-level) |
| Retry | **429, 500, 529** · never 400/401/403/404/413 · SDK default retries **2** |
| Batch | **~50%** cheaper · up to **24 h** (most < 1 h) · **100,000** requests or **256 MB** per batch · `custom_id` · JSONL ✅ |
| Cache write | **1.25×** (5-min TTL) · **2×** (1-hour TTL) ✅ |
| Cache read | ≈ **0.1×** input (or less, model-dependent) ✅ |
| Thinking (4.7+/5.x) | `{"type": "adaptive"}` + `output_config.effort`: low / medium / high / xhigh / max ✅ |
| Thinking (older) | `budget_tokens` **≥ 1024** and **< `max_tokens`** |
| Models ✅ | `claude-haiku-5-5` · `claude-sonnet-5-5` · `claude-opus-5-5` · 1M context · 128K max output |
| Multishot | **3–5** examples |
| Token | ≈ **4** English characters |
| `tool_choice` | `auto` · `any` · `tool` · `none` |
| MCP | Tools = model · Resources = app · Prompts = user · stdio / Streamable HTTP · JSON-RPC 2.0 |
| Hook events | `PreToolUse` · `PostToolUse` · `UserPromptSubmit` · `Stop` · `SessionStart` |

More rapid-fire traps: [[09 Cheat Sheet]] · flashcards: [[10 Flashcards]].

---

## 13. Original practice questions
> ⚠️ Original practice questions written for this vault, **not** real exam questions. Answers are collapsed. Full mock exam: [[11 Practice Exam]] · answer key: [[12 Exam Answers]].

**1. (D2)** A support web app calls the Claude API directly from the browser. The API key is embedded in the JavaScript bundle, obfuscated. Security flags it. What is the right fix?
- A) Use a stronger obfuscation library and rotate the key weekly
- B) Move the call to your backend: the key lives in an env var / secret manager, the backend authenticates your users and proxies requests
- C) Put the key in the system prompt and instruct Claude never to reveal it
- D) Store the key in the browser's local storage instead of the bundle

> [!success]- Answer
> **B.** Keys never reach the client; a backend proxy keeps the key server-side and lets you authenticate users. Obfuscation (A) and client storage (D) are still extractable; C puts a secret in a prompt, which is explicitly forbidden.

**2. (D2)** Every night you must label 500,000 product reviews. Results are needed by the next morning and cost is the main concern. Which design fits?
- A) Streaming with one connection per review
- B) Synchronous calls to Opus in a tight loop with retries
- C) Message Batches with Haiku, split into at least 5 batches, one `custom_id` per review
- D) Prompt caching alone, with synchronous calls

> [!success]- Answer
> **C.** Nobody is waiting live → Batch (~50% cheaper, up to 24 h). A batch holds at most 100,000 requests (or 256 MB), so 500,000 reviews need at least 5 batches. Haiku fits high-volume classification. Streaming (A) is for interactive UX; caching (D) helps a repeated prefix but is not the main lever here.

**3. (D2) — Choose 2.** Production logs show a mix of 400, 429 and 529 errors. Which two handling rules are correct?
- A) Retry 429 with exponential backoff + jitter, honouring `retry-after`
- B) Retry 400 up to three times before alerting
- C) Retry 529 with backoff
- D) Treat 413 as transient and retry immediately

> [!success]- Answer
> **A, C.** 429 (rate limit) and 529 (overloaded) are transient. 400 and 413 are request errors: fix or shrink the request, don't retry. Note ✅: a 429 caused by a *monthly spend cap* has no `retry-after` and waiting won't fix it.

**4. (D5)** Your system prompt starts with the current timestamp, followed by a 20k-token policy manual marked with `cache_control`. `usage.cache_read_input_tokens` is always 0. What fixes it?
- A) Switch the cache TTL from 5 minutes to 1 hour
- B) Move the timestamp (and any other dynamic content) after the cached prefix, so the stable part comes first
- C) Remove `cache_control` and rely on Batch instead
- D) Lower `max_tokens`

> [!success]- Answer
> **B.** Any change in the prefix is a cache miss, and the timestamp changes every call. Static first, dynamic last (tools → system → messages). A longer TTL (A) doesn't help when the prefix never matches.

**5. (D5)** You send `thinking: {type: "enabled", budget_tokens: 4000}` to `claude-opus-5-5` and receive a 400 error. What should you do?
- A) Raise `budget_tokens` above `max_tokens`
- B) Lower `budget_tokens` below 1024
- C) Use `thinking: {"type": "adaptive"}` with `output_config: {"effort": "high"}`
- D) Retry with backoff; it is a transient error

> [!success]- Answer
> **C.** ✅ On 4.7 and later models (including 5.5), manual `budget_tokens` is rejected with 400; use adaptive thinking with an `effort` level. A and B break the classic rule anyway (≥ 1024 and < `max_tokens`); D retries a 400, which never helps.

**6. (D1)** An invoice pipeline always does the same three steps: extract fields → validate them → post to the accounting system. A teammate proposes an autonomous multi-agent system. What do you recommend?
- A) Orchestrator-workers with one subagent per step
- B) Prompt chaining with a validation gate between steps, plus human approval before posting if the action is costly or irreversible
- C) A single agent with every tool and no iteration cap, so it can finish any invoice
- D) An evaluator-optimizer loop for every invoice

> [!success]- Answer
> **B.** Fixed, known steps = workflow (prompt chaining). Start simple; agents only when measurably needed. C breaks the agent safeguards (iteration cap, budget, human gates).

**7. (D8)** In one turn Claude returns two `tool_use` blocks (`get_order` and `get_customer`). Your code sends two separate user messages, each with one `tool_result`. What is correct?
- A) Return only the first result; Claude will ask again for the second
- B) Send one user message containing both `tool_result` blocks, placed first in the content, each matching its `tool_use_id`
- C) Put the results in an assistant message
- D) Set `tool_choice` to `none` to avoid parallel calls

> [!success]- Answer
> **B.** Parallel tool calls → all results together in one user message, first in the content, one per `tool_use_id`. Results never go in an assistant message (C).

**8. (D6)** A support chatbot works well early on but gets noticeably worse after ~200 messages: it forgets constraints and drifts off-topic. What is the best first fix?
- A) Switch to the largest model so it can handle more context
- B) Summarise/compact older turns, retrieve only relevant information, and restate critical constraints
- C) Set temperature to 0
- D) Paste the full knowledge base into every request so it always has everything

> [!success]- Answer
> **B.** This is context rot: more irrelevant tokens → worse focus. Compaction, retrieval and restating constraints address it. D makes it worse; A and C don't address the cause.

> **Pattern:** the right answer is the **simplest correct mechanism placed in the right layer** (code, backend, workflow, prefix order). Distractors add size (bigger model, more agents), add hope (prompt instructions, temperature 0) or misuse a feature (streaming for bulk, caching for memory).

---

## 14. How to eliminate distractors in Foundations
> [!example] Eliminate first the option that…
> - **Over-engineers:** an agent where a workflow is enough, multi-agent "always", Opus where Haiku passes the evals.
> - **Puts a rule in the prompt that belongs in code:** "tell Claude never to…", CLAUDE.md for must-never rules, system prompt as the injection defence.
> - **Trusts the model:** to decide access, to produce valid JSON with temperature 0, to remember the conversation.
> - **Retries the wrong thing:** 400/401/403/404/413, or retries 429 immediately without backoff.
> - **Uses the wrong access pattern:** streaming for offline bulk, Batch for chat UX, caching as "memory".
> - **Breaks the cache:** dynamic content at the start of the prefix.
> - **Treats external content as instructions:** web, email, docs, tool or MCP output.
> - **Puts secrets in the client**, repo, logs or prompts.
> - **Decides without evals:** switching models or prompts "because it looks better".
>
> **Keyword map:** *deterministic* → code/hooks · *untrusted* → data, not instructions · *offline/bulk* → Batch · *interactive* → streaming · *repeated prefix* → caching.

**"Choose N" items:** count exactly how many they ask for and judge each option separately as true or false.
**Time:** ≈ 2:15 per item. Flag and move on after ~3 min; come back at the end; leave nothing blank.

---

## 15. Final checklist
**The night before**
- [ ] Read §2 (golden rules) and §3 (signals) twice
- [ ] Redid the practice questions in §13 without opening the answers
- [ ] Clear on: `stop_reason` values (§5.2), retry table (§5.4), Batch and caching numbers (§12), thinking syntax (§8.3), workflow patterns (§4.2), tool_result rules (§11.1), MCP primitives (§11.3), lethal trifecta (§10.1)
- [ ] Skimmed [[09 Cheat Sheet]] traps
- [ ] Checked the exam appointment time and requirements
- [ ] Sleep 7–8 h 😴 (no new material)

**Exam morning**
- [ ] Only §2, §3 and §12
- [ ] Be ready 30 min early
- [ ] Mantra: **stateless · check stop_reason · retry only transient · simplest pattern · cheapest model that passes evals · enforce in code · external content is data**
