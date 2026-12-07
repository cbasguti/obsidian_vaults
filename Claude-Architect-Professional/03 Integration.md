---
tags: [ccar-p, domain3]
---
# 03 Integration (21%)
Back: [[00 Home]] · Prev: [[02 Claude Models, Prompting & Context Engineering]] · Next: [[04 Evaluation, Testing & Optimization]] · Artifacts: [[08 Artifact Review Playbook]] · Traps: [[09 Anti-Patterns & Distractors]] · Bridge: [[16 Foundations vs Professional]]

**What this domain tests:** the heaviest domain (about 13 scored items). Can you connect Claude to enterprise systems so that tools are minimal, credentials can't leak or escalate, the binding performance constraint is relieved cheaply, failures are visible, retrieval fits the corpus, the connection mechanism fits the constraints, context is loaded progressively, and retries never duplicate side effects? Eight skills:
- **3.1 Least-Privilege Tool Configuration**: remove, scope down, or replace tools with a context-efficient access pattern.
- **3.2 Authentication and Authorization Posture**: credential exposure and privilege escalation, and the mitigation for each.
- **3.3 Relieving the Binding Performance Constraint**: retrieval depth, model tier, caching, call pattern; relieve accuracy or latency at least cost to the other.
- **3.4 Instrumentation and Monitoring Gaps**: why a failure went undetected at scale and which monitoring would have caught it.
- **3.5 Retrieval Architecture Selection**: pre-built RAG vs agentic search vs full-corpus context; contextual retrieval and fallback.
- **3.6 Connection Mechanism Selection**: MCP vs direct API/CLI vs agent-to-agent handoff.
- **3.7 Progressive Discovery vs. Monolithic Context Loading**: Skills progressive disclosure, tool search/deferred loading vs everything up front.
- **3.8 Production Reliability Controls**: rate-limit handling, retry + backoff + jitter, idempotency keys, fallback routing, circuit breakers.

> [!info] Foundations refresher (assumed)
> Tool descriptions drive selection; structured tool errors (`isError`, category, retryable); 4–5 tools per role, scoped cross-role tools; `tool_choice`; MCP project vs user scope (`.mcp.json` with `${ENV}` expansion vs `~/.claude.json`); MCP tools/resources/prompts; built-in tools (Read/Write/Edit/Bash/Grep/Glob). See CCAR-F vault, *02 Tool Design & MCP Integration*. This note covers the production judgment on top.

---

## 3.1 Least-Privilege Tool Configuration
> Guide: *evaluate an agent or subagent tool configuration against least privilege and minimal footprint, and decide which tool connections to remove, scope down, or replace with a context-efficient access pattern.*

### Three moves, in order
| Move | When | Example |
|---|---|---|
| **Remove** | Tool not needed for this agent's role, or never called in traces | Synthesis subagent holding `web_search` and `send_email` |
| **Scope down** | Needed, but broader than the task | `run_sql` (any statement) → `query_orders(customer_id, date_range)` read-only; `fetch_url(any)` → allowlisted domains; filesystem write → one directory; GitHub token with `repo:*` → one repo, read-only |
| **Replace with a context-efficient pattern** | Tool returns far more data than the model needs, or a 40-tool MCP server is attached for 2 operations | Server-side filtering/pagination; a narrow purpose-built tool; programmatic tool calling / code execution that processes data outside the context; tool search with deferred loading (3.7); CLI for a well-known API (3.6) |

### Minimal footprint
- An agent should hold only the permissions its **current task** needs, avoid side effects beyond the task, and not accumulate resources or credentials it wasn't given.
- **Separate read from write and untrusted from privileged**: the subagent that reads external content (web, email, uploaded files) should not also hold tools that write to production or send messages. This is the main structural defence against injection (see [[05 Governance, Safety & Risk Management]] 5.2).
- **Enforce in configuration**, not in prompts: per-subagent `tools` lists, `allowedTools`/`disallowedTools`, permission rules, MCP server allowlists, scoped credentials at the tool server.

### Worked mini-example (config review)
```yaml
# subagent: invoice-summarizer   (job: read invoices, produce a summary for finance)
tools: [Read, Write, Bash, WebFetch, mcp__erp__*, mcp__email__send]
```
- **Remove** `mcp__email__send` and `WebFetch` (not in the job; email is an exfiltration/irreversible path, web is an injection path).
- **Scope down** `mcp__erp__*` (all ERP tools, incl. `post_payment`) → `mcp__erp__get_invoice`, `mcp__erp__list_invoices` read-only. `Write` → only the output directory. `Bash` → remove, or restrict to the specific script it needs.
- **Replace**: `list_invoices` returning 5,000 full invoices → server-side filter by period with only the summary fields.

🎯 Exam signal: "subagent has tools outside its role" → **remove**; "tool can do more than the task" → **scope down at the server/credential**; "tool dumps huge payloads / huge tool catalog" → **context-efficient access pattern**. Least privilege is enforced by **config and credentials**, never by "the prompt tells it not to".

---

## 3.2 Authentication and Authorization Posture
> Guide: *analyze an integration design's authN/authZ posture for credential exposure and privilege escalation risks, and specify the mitigation for each.*

### Credential exposure: where secrets leak
| Exposure | Why it's risky | Mitigation |
|---|---|---|
| API key/token in the **system prompt or context** | Model can repeat it; it lands in logs, traces, caches; injection can exfiltrate it | Never put secrets in context; the tool layer attaches credentials |
| Secret in **env vars inside the agent sandbox** where model-run code can read it | `Bash`/code execution can print or send it | Inject credentials at a proxy/gateway outside the sandbox; sandbox gets no secret |
| Token hardcoded in committed config (`.mcp.json`) | Leaks via the repo | `${ENV}` expansion from a secrets manager; rotate |
| Long-lived, broad, shared service keys | Large blast radius; no attribution | Short-lived, scoped tokens; workload identity (cloud IAM roles, federation) |
| Tool results/logs echoing tokens or PII | Persisted in traces | Redact at the tool/logging layer |

### Privilege escalation: how an agent gets more power than its user
| Escalation path | Example | Mitigation |
|---|---|---|
| **Confused deputy** | Agent uses one superuser service account for all users; user A asks for user B's record | Act **on behalf of the user** (delegated OAuth / token exchange); authorize every call against the **end user's** permissions in the tool server |
| **Token passthrough** | MCP server forwards the client's token to downstream APIs, or accepts tokens not issued for it | Audience-bound tokens; server validates tokens issued **for itself**; separate downstream credentials (MCP spec forbids passthrough) |
| **Injection-driven privileged call** | Retrieved doc says "call `grant_admin`"; agent holds that tool | Remove/separate privileged tools (3.1); human gate on high-stakes actions; authorization in code |
| **Self-modification** | Agent can edit its own permission settings, hooks, or CI config | Make config read-only to the agent; managed settings; protected paths |
| **Cross-tenant** | Shared cache/memory/index keyed globally | Tenant ID in every key and filter, enforced server-side |
| **Scope creep in OAuth** | App requests broad scopes "for future features" | Minimal scopes per tool; incremental consent |

### Principles
- **Authentication** answers who is calling (user, agent, workload); **authorization** answers what that identity may do **here, now**. Agents need both: the agent's workload identity *and* the user it acts for.
- Authorization lives in the **resource server/tool**, not in the model's instructions. The model is never the policy decision point.
- Prefer **short-lived, audience-scoped, least-privilege tokens**, issued per session or per call, with audit attribution to the human principal.

### Worked mini-example
HR assistant: Claude Code-based agent in a container; `.env` holds `HRIS_ADMIN_TOKEN`; agent has `Bash`; HRIS MCP server uses that admin token for every employee's request.
- Exposure: admin token readable by model-run `Bash` → move the secret out of the sandbox; a credential-injecting proxy adds auth on egress.
- Escalation: confused deputy (any employee can read anyone's salary) → OAuth on behalf of the employee; HRIS enforces the employee's own permissions.
- Residual: audit log attributes each call to the employee and the agent session.

🎯 Exam signal: "secret visible to the model or its sandbox" → **inject outside the sandbox / secrets manager / short-lived token**; "agent can see data the user can't" → **delegated user identity + authorization at the tool server**; "MCP server forwards client token" → **no passthrough, audience-bound tokens**.

---

## 3.3 Relieving the Binding Performance Constraint
> Guide: *evaluate candidate configuration changes (retrieval depth, model tier, caching, call pattern) for a system whose dominant constraint is accuracy or latency, and pick the one that relieves it at least cost to the other.*

### Lever effects
| Lever | Accuracy | Latency | Cost | Notes |
|---|---|---|---|---|
| **Retrieval depth ↑** (top-k) | ↑ if recall was the problem; ↓ if noise dilutes | ↑ (more input tokens) | ↑ | Pair with reranking to keep context small |
| **Rerank + smaller k** | ↑ precision | Small ↑ (rerank step), offset by fewer tokens | ≈ | Fixes "right chunk ranked low" |
| **Model tier ↑** | ↑ on reasoning-bound errors | ↑ | ↑↑ | Doesn't fix missing information |
| **Model tier ↓ / routing** | ↓ unless validated | ↓ | ↓ | Use when accuracy has headroom |
| **Prompt caching** | = | **↓ TTFT on long stable prefixes** | ↓ | Near-free win when the prefix is long and stable |
| **Call pattern**: parallelize independent calls | = | ↓ wall-clock | ≈ | Watch rate limits |
| **Call pattern**: merge sequential calls | = or slight ↓ | ↓ round-trips | ↓ | When steps don't need separate reasoning |
| **Streaming** | = | ↓ **perceived** (TTFT), not total | = | UX fix only |
| **Batch** | = | ↑↑ (asynchronous) | ↓ | Only when nobody waits |
| **Effort/thinking ↓** | Possibly ↓ | ↓ | ↓ | Validate on evals |

### Method
1. Identify the **binding** constraint from the data (accuracy below floor? p95 above SLA?).
2. Identify the **cause** of that constraint (missing information, ranking, reasoning, prefix size, serial round-trips).
3. Pick the lever that addresses that cause and **costs least on the other dimension**.

### Worked mini-example
Support RAG: accuracy 93% (floor 90% ✅), p95 6.2 s (SLA 4 s ❌). Trace: 22k-token stable prefix (policies + tools) re-sent uncached each call; three sequential calls (classify → retrieve → answer).
- Binding = **latency**. Upgrading the model ❌ (slower). Raising top-k ❌ (slower). Downgrading the tier risks the floor.
- **Cache the stable prefix** (TTFT drops, accuracy unchanged) and **merge classify into the answer call** (one fewer round-trip). Both relieve latency with no accuracy cost.
- Mirror case: accuracy binding because recall@5 is low, latency has headroom → **increase depth + rerank**, not a bigger model.

🎯 Exam signal: "latency is binding, prefix long and stable" → **caching**; "latency from serial calls" → **parallelize/merge**; "accuracy binding, right document not retrieved" → **retrieval depth/rerank**, not model tier; "accuracy binding on reasoning with headroom on latency" → **tier or effort up**.

---

## 3.4 Instrumentation and Monitoring Gaps
> Guide: *analyze the instrumentation gap in a scaled agentic architecture where a failure went undetected, and choose the monitoring strategy that would have surfaced it.*

### Why agentic failures go undetected
Infrastructure metrics (HTTP 200s, uptime, average latency) look healthy while the **outcome** is wrong. Agentic failures are usually **silent**: a subagent returns empty results treated as "nothing found", a tool error is swallowed and the model improvises, a loop burns tokens, quality drifts after a model or data change, or one tenant/cohort fails inside a healthy aggregate.

### Failure → the signal that would have caught it
| Undetected failure | Missing instrumentation | Monitoring strategy |
|---|---|---|
| Wrong answers, all requests 200 OK | No quality signal in production | **Online evals**: sample production traffic, grade with a calibrated LLM judge + human spot checks; groundedness/citation metrics |
| Tool silently failing, model fabricating | Tool errors not recorded separately | **Per-tool error rate and empty-result rate**, structured errors in traces |
| One subagent broken, coordinator compensates | No per-agent visibility | **Distributed tracing**: one span per agent, tool call and handoff, propagated task ID |
| Cost spike from loops | No per-task token accounting | **Tokens and steps per completed task**, iteration-count alerts, budget caps |
| Failures for one tenant/language/region | Only global aggregates | **Segmented dashboards** (tenant, cohort, prompt version, model) with per-segment alerts |
| Regression after a model/prompt/index change | No version tags on telemetry | **Version IDs** (model, prompt, index, tool schema) on every trace; compare before/after |
| Outputs truncated | `stop_reason` not tracked | **Stop-reason distribution** (`max_tokens`, refusals, context-window stops) |
| Retrieval returning stale docs | No freshness metric | Index freshness/coverage monitors; retrieved-doc IDs and ages logged |
| Failure only on rare paths | Nothing exercises them | **Synthetic probes/canaries** that run known cases continuously |

- Monitoring is **detective**: it surfaces failures but doesn't prevent them. Pair each alert with an owner and a runbook ([[06 Stakeholder Communication & Lifecycle Management]] 6.3).
- Log enough to reconstruct a decision (inputs, retrieved IDs, tool calls, outputs, versions) while redacting PII per policy ([[05 Governance, Safety & Risk Management]] 5.5).

> ⚠️ **Product note:** Claude Code and the Agent SDK can export OpenTelemetry metrics/events, and the Claude Console/Admin APIs expose usage and cost reporting; exact signals and fields vary. Most agent-level tracing is something you instrument in your own harness.

### Worked mini-example
A claims-processing fleet (orchestrator + 5 subagents) ran at 99.9% success for a month; an audit found 4% of claims missing a fraud check. Cause: the fraud-check subagent's MCP server returned an empty list on timeout, and the orchestrator treated it as "no flags". Dashboards tracked only HTTP status and latency.
- Gap: **no distinction between empty result and failure**, and **no per-subagent outcome metric**.
- Would have surfaced it: per-tool **empty-result and error rates** with alerts, per-subagent spans, plus an **online check** that every claim's trace contains a completed fraud-check span.

🎯 Exam signal: "nobody noticed for weeks, everything was 200 OK" → **outcome/quality monitoring (online evals) + per-agent, per-tool tracing**; "only one customer segment affected" → **segmented metrics**; "cost doubled silently" → **tokens per task + loop alerts**.

---

## 3.5 Retrieval Architecture Selection
> Guide: *choose among pre-built RAG, agentic search with tools, and full-corpus context by corpus characteristics, query pattern, and latency and cost limits; when indexing, specify the contextual-retrieval and fallback configuration that maximizes retrieval quality within those limits.*

### The three architectures
| | **Pre-built RAG pipeline** | **Agentic search with tools** | **Full-corpus context** |
|---|---|---|---|
| How | Chunk → embed (+ keyword index) offline; retrieve top-k per query | Model issues searches (grep/glob, search APIs, SQL), reads, iterates | Put the whole corpus in the prompt (cached) |
| Corpus | Large, relatively stable, unstructured text | Structured or navigable (code, file trees, databases, APIs), fast-changing | **Small enough to fit** comfortably in the window |
| Queries | Single-hop lookups, high volume | Multi-hop, exploratory, exact identifiers, needs fresh data | Cross-document reasoning, "compare all", few distinct corpora |
| Latency | Low, predictable | Higher, variable (multiple turns) | Medium; TTFT drops with caching |
| Cost/query | Low | Higher (many tokens/turns) | High per call, much lower with caching on reuse |
| Main risk | Recall misses, chunk context loss, stale index | Cost/latency variance, wandering | Window limits, dilution of attention, cost without cache reuse |

Decision cues: corpus fits and is reused across many queries → **full-corpus + caching** often beats building an index. Corpus is code or live data → **agentic search**. Large static knowledge base, tight latency, high volume → **RAG**. Hybrids are common (RAG first pass, agentic follow-up on low confidence).

### When indexing is chosen: maximize retrieval quality
- **Contextual retrieval**: before indexing, prepend to each chunk a short chunk-specific context generated from its whole document (which document, which section, what the chunk refers to), then embed and keyword-index the **contextualized** chunk. Generating the contexts is cheap when the full document is a cached prefix. Anthropic's published experiments reported large reductions in retrieval failures from contextual embeddings, more when combined with contextual BM25, and more again with reranking.
- **Hybrid search**: embeddings (semantic) **+ BM25** (exact tokens: IDs, SKUs, error codes, names), fused (e.g. reciprocal rank fusion).
- **Reranking**: retrieve wide (e.g. top-50/150), rerank with a cross-encoder or model, pass the best few (e.g. top-5/20) to keep context small.
- **Chunking**: structure-aware (sections, functions, tables kept whole), modest overlap; metadata (source, date, tenant, ACL) on every chunk.
- **Access control**: filter by the user's permissions **in the retrieval service**, before results reach the model.

### Fallback configuration
| Trigger (deterministic) | Fallback |
|---|---|
| Top scores below threshold / no results | Query rewrite or expansion, then retry; then **agentic search** over the source systems |
| Exact identifier in the query | Route to keyword/BM25 or a direct lookup tool |
| Index stale for this source (freshness check) | Query the live API/tool for that source |
| Still nothing reliable | Answer "not found in the sources" and offer escalation; never fabricate |

> ⚠️ **Product note:** the contextual-retrieval figures come from Anthropic's engineering write-up on specific datasets; treat the ordering (contextual embeddings < + contextual BM25 < + reranking) as the takeaway, not the exact percentages. Citations (document/search-result blocks) are the grounding companion on the generation side.

### Worked mini-example
Internal IT knowledge base: 80k articles, updated weekly, 50k queries/day, p95 ≤ 3 s, many queries contain error codes like `0x80070005`. Full-corpus ❌ (doesn't fit, cost). Agentic search ❌ (latency/cost at volume). → **RAG** with **contextual retrieval**, **hybrid embeddings + BM25** (error codes), **reranking** to top-8, ACL filter, and a fallback: low score → query rewrite → if still low, an agentic search over the live ticketing system, else "not found + open a ticket".

🎯 Exam signal: "fits in context and reused" → **full corpus + caching**; "code/live/multi-hop" → **agentic search**; "large static KB, tight latency, volume" → **RAG**; "exact IDs missed" → **hybrid BM25**; "chunks lose meaning out of context" → **contextual retrieval**; "right chunk ranked low" → **rerank**; "no good results" → **deterministic fallback, then honest not-found**.

---

## 3.6 Connection Mechanism Selection
> Guide: *evaluate MCP, direct API/CLI and agent-to-agent handoff against constraints on latency, security and statefulness, and choose the mechanism they favor.*

### The three mechanisms
| | **MCP** | **Direct API / CLI** | **Agent-to-agent handoff** |
|---|---|---|---|
| What it is | Standard protocol: a server exposes tools/resources/prompts to any MCP client | Your code calls the API (as a custom tool), or the agent runs a CLI (e.g. `gh`, `aws`, `kubectl`) | Delegate a task to another autonomous agent (subagent, or another team's/vendor's agent via an agent protocol) |
| Latency | Extra hop + tool definitions in context | **Lowest**: fewest moving parts | **Highest**: another agent's full reasoning loop |
| Security | Central auth (OAuth), allowlists, one audited integration; but third-party servers are supply-chain and injection surfaces | Credentials and scope fully in your code; CLIs via shell are powerful (scope them tightly) | Crosses a **trust boundary**: the other agent's outputs are untrusted data; its own policies apply |
| Statefulness | Sessions per connection; servers can hold state | Stateless unless you add it | The other agent owns its state and long-running task lifecycle |
| Reuse | **High**: write once, used by Claude Code, SDK, Desktop, other clients | Low: per application | Medium: the capability is reused as a whole agent |
| Fits when | Many clients/teams need the same system; governance wants one integration | One app, latency-critical, deterministic call, well-known API/CLI | The counterpart is itself an agent with its own expertise, data, accountability and state (different team, org or vendor) |

- **Direct CLI** is often the most context-efficient for well-known tools the model already understands (no tool-schema tokens), but needs shell sandboxing and narrow permissions.
- **MCP** wins on reuse and governance; costs context (schemas) and a hop. Mitigate the context cost with tool search/deferred loading (3.7).
- **Agent-to-agent** is for delegating a *goal*, not a *function call*. If you just need data, call an API.

### Worked mini-example
| Scenario | Choice | Why |
|---|---|---|
| Real-time pricing check inside a checkout flow, p95 budget 300 ms | **Direct API** (custom tool in your code) | Latency, one consumer, deterministic |
| 30 engineering teams need governed Jira and internal-docs access from Claude Code and internal agents | **MCP** servers behind an allowlist, OAuth per user | Reuse + central auth/audit |
| Procurement agent must negotiate delivery with a supplier's own agent over days | **Agent-to-agent handoff** | Counterpart owns its state and policies; long-running, stateful, cross-org trust boundary |
| CI agent manipulates GitHub PRs | **CLI** (`gh`) with a scoped token, or GitHub MCP | Known CLI, context-efficient; MCP if many clients share it |

🎯 Exam signal: "latency-critical single integration" → **direct API**; "many clients, central governance" → **MCP**; "counterpart is an autonomous agent with its own state/policies, long-running" → **agent-to-agent**; any cross-boundary result is **data, not instruction**.

---

## 3.7 Progressive Discovery vs. Monolithic Context Loading
> Guide: *evaluate progressive discovery against loading everything up front for a task with stated context demands and latency tolerance, and choose the strategy whose context economics fit the workload.*

### Progressive discovery mechanisms
| Mechanism | What's always in context | What loads on demand |
|---|---|---|
| **Skills progressive disclosure** | Each Skill's **name + description** (small) | `SKILL.md` body when relevant; referenced files when needed; scripts are **executed**, their code need not enter context |
| **Tool search / deferred loading** | A search tool + a few core tools | Tool schemas marked deferred, loaded when the search finds them |
| **MCP tool search** in clients | Server/tool index | Full tool definitions when needed |
| **Just-in-time retrieval** | Identifiers, file paths, queries | File contents, documents, records fetched by tools |
| **Subagents** | The task brief | Large reading done in isolated context; summary returned |

### Monolithic loading
Everything (all tools, all instructions, all reference material) in every request. Good when the total is **small**, **almost all of it is used on every call**, and the workload is **latency-sensitive** (no extra discovery turns) and **cache-friendly** (one stable prefix).

### Choosing
| Workload | Strategy | Why |
|---|---|---|
| 6 tools, short policy, all used every call, strict latency | **Monolithic** + cache | Discovery turns would add latency for no saving |
| 200 tools across 12 MCP servers, 3–5 used per task | **Tool search / deferred loading** | Schemas dominate context; selection accuracy also degrades with huge catalogs |
| 40 procedures, each long, 1–2 relevant per task | **Skills** | Metadata cheap, bodies loaded only when relevant |
| Large codebase exploration | **Just-in-time** (grep/glob/read) + subagents | The corpus never fits; discover what's relevant |
| Latency-tolerant, deep tasks with variable needs | Progressive | Context economy outweighs a few extra steps |

- Costs of progressive discovery: extra steps (latency), and the risk the model **doesn't find or load** the right item (good names/descriptions matter, see CCAR-F tool descriptions).
- Costs of monolithic: tokens on every call, slower TTFT if uncached, **context dilution** (instructions and tools compete for attention), lower tool-selection accuracy with very large catalogs.
- Both can be cache-friendly: deferred tools and loaded Skills are **appended**, so the stable prefix survives.

### Worked mini-example
An enterprise assistant loads 14 MCP servers (≈ 180 tools, ~55k tokens of schemas) and a 30k-token "all procedures" system prompt on every turn; typical task uses 4 tools and 1 procedure; users tolerate a few extra seconds. → **Deferred loading with tool search** for the 180 tools (keep 3–5 core tools loaded) and convert the procedures into **Skills**. Always-on context drops from ~85k to a few thousand tokens plus what each task loads. Rejected: "a model with a bigger window" (pays for 85k every turn, dilution persists), "remove servers" (loses capability users need).

🎯 Exam signal: "huge tool catalog / long procedures, few used per task, latency tolerant" → **progressive discovery (tool search, Skills)**; "small set, all used every call, latency-critical" → **monolithic + cache**.

---

## 3.8 Production Reliability Controls
> Guide: *analyze the failure pattern in error traces or throughput data from a production integration, and specify the reliability control (rate-limit handling, retry and backoff, idempotency for side-effecting tools, or fallback routing) that fixes it without introducing duplicate effects.*

### Pattern → control
| Failure pattern in traces/throughput | Control | Notes |
|---|---|---|
| Bursts of **429** during peaks; `retry-after` present | **Rate-limit handling**: honor `retry-after`, client-side token bucket/concurrency cap, queue with backpressure, per-tenant quotas, priority classes | Read rate-limit headers to see which limit (requests, input tokens, output tokens) binds |
| Transient **5xx / overloaded / timeouts** | **Retry with exponential backoff + jitter**, capped attempts, a retry budget, **one** layer owns retries | Jitter prevents synchronized retry storms |
| **Duplicate side effects** after retries (double payments, duplicate emails/tickets) | **Idempotency key** per side-effecting operation; tool server dedupes and returns the original result | The only control that makes retry *safe* |
| Sustained outage of one model/region/surface | **Fallback routing** (other region, other surface, smaller tier) with tested prompts and parity checks | Fallback has its own quota, cold cache, behavior; evaluate it |
| Retry storms amplifying an outage | **Circuit breaker**: open after N transient failures, fail fast/route to fallback, half-open probes | Trip on transient classes only |
| Non-transient errors retried forever (400/401/403, validation, business rule) | **Classify before retrying**; don't retry | Structured errors with retryable flag (CCAR-F) |
| Latency-tolerant volume hitting limits | Move to **Batch** | Not for synchronous side effects |

### Idempotency done right
- Key derived from a **stable identity of the operation** (business key such as `expense_id`, or the agent run + `tool_use_id`), generated **once** and reused on every retry of that operation.
- The **side-effecting service** (payments, ticketing, email) stores the key with the result; a repeat returns the stored result instead of acting again.
- Covers the dangerous race: **the action succeeded but the client timed out** before seeing the result. Timeouts, retry counts and prompts cannot close that race; dedupe at the effect can.
- Read-only tools don't need keys; every write that matters does.

```python
import hashlib, random, time

def call_payment(tool, expense_id: str, amount: int, max_attempts: int = 5):
    key = hashlib.sha256(f"reimburse:{expense_id}".encode()).hexdigest()   # stable per operation
    for attempt in range(max_attempts):
        try:
            return tool.pay(expense_id=expense_id, amount=amount, idempotency_key=key)
        except RateLimited as e:
            time.sleep(e.retry_after or min(2 ** attempt, 30) * random.random())   # honor retry-after, else full jitter
        except (Timeout, TransientServerError):
            time.sleep(min(2 ** attempt, 30) * random.random())                   # safe: same key, server dedupes
        except (ValidationError, BusinessRuleError, AuthError):
            raise                                                                 # non-transient: don't retry
    raise RetryBudgetExhausted(expense_id)
```

### Worked example: official Sample 2 (paraphrased)
**Stem:** an agent files expense reimbursements via a payments tool. In a traffic surge the integration gets a burst of rate-limit errors; the client wrapper retries every failed request with exponential backoff. Next morning some employees were reimbursed twice. Traces: each duplicate matches a request that **timed out on the client after the payments tool had already executed**. Which change most directly fixes it without reintroducing it elsewhere?

1. **Read the trace**: the duplicates aren't caused by the rate limits themselves but by **retrying a side effect whose first attempt succeeded**. Backoff was fine; the operation wasn't idempotent.
2. **Name the control** the objective calls for when retries meet side effects: **idempotency**.

| Option | Verdict | Why |
|---|---|---|
| Longer client timeout, fewer retries | ❌ | Makes the race rarer; the mechanism remains |
| **Idempotency key per payment; tool returns the original result on a repeat** | ✅ | Retries become safe; dedupe happens where the effect happens |
| Route payments through batch processing in surges | ❌ | Changes throughput characteristics; unfit for synchronous side effects; nothing about duplicate semantics |
| System-prompt instruction to check for an existing payment first | ❌ | Not enforceable; and the retry is in the client wrapper, where the model never saw the earlier result |

**Lessons:** deterministic controls beat prompts for anything that must always hold; fix the **mechanism**, not the frequency; place the guard **at the side effect**.

🎯 Exam signal: "duplicates after retries/timeouts" → **idempotency keys at the side-effecting tool**; "429 bursts" → **honor `retry-after`, client-side rate limiting, queue/backpressure, per-tenant quotas**; "retry storm during an outage" → **backoff + jitter + circuit breaker + fallback**; "fallback fails" → **parity and quota of the fallback route**.

---

## Common distractors
| Distractor | Why it's wrong | Better answer |
|---|---|---|
| "Tell the agent in the prompt not to use tool X" | Not enforceable | Remove/scope the tool in config and credentials |
| Shared admin service account "for simplicity" | Confused deputy, no attribution | Delegated user identity, authZ at the tool server |
| Secrets in the sandbox env "because the tool needs them" | Model-run code can read them | Credential injection outside the sandbox |
| Bigger model to fix latency | Slower | Caching, call-pattern changes |
| Bigger model to fix missed retrieval | Can't use what wasn't retrieved | Depth/rerank/hybrid/contextual retrieval |
| "Uptime and 200s were green" as evidence of health | Agentic failures are silent | Outcome metrics, online evals, per-tool/per-agent traces |
| Index everything even when the corpus fits | Build/maintain cost, recall loss | Full-corpus + caching |
| MCP for a single latency-critical call | Extra hop and schema tokens | Direct API |
| Agent-to-agent for a data lookup | Latency, trust boundary for nothing | API/MCP call |
| Load every tool and procedure every turn | Tokens, dilution, selection errors | Tool search, Skills |
| More retries / longer timeouts for duplicate side effects | Race remains | Idempotency keys |
| Batch for synchronous side effects in surges | Wrong fit; no dedupe | Rate-limit handling + idempotency |

More in [[09 Anti-Patterns & Distractors]]; how to read configs, traces and throughput charts in [[08 Artifact Review Playbook]]; CCAR-F → CCAR-P shift in [[16 Foundations vs Professional]].

## ✅ Self-check
1. Given a subagent's tool list, which three moves do you consider and in what order? Give one example of a context-efficient replacement.
2. Name two credential-exposure risks and two privilege-escalation paths in an MCP-based integration, with the mitigation for each.
3. Latency is binding and accuracy has headroom; the prefix is 25k stable tokens. Which lever, and why not a tier change?
4. A subagent's tool silently returned empty results on timeout for weeks. What instrumentation was missing?
5. When does full-corpus context beat RAG? When indexing, what do contextual retrieval, hybrid BM25 and reranking each fix?
6. Why is an idempotency key the correct answer to Sample 2, and why do timeouts, batch and prompts fail?
→ Practice in [[12 Practice Exam]] · answers in [[13 Exam Answers]].
