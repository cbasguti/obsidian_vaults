---
tags: [ccdv-p, domain6]
---
# 06 Cost & Latency Optimization at Scale (8%)
Back: [[00 Home]] · Traps: [[09 Anti-Patterns & Distractors]] · Review: [[15 Premium Cheat Sheet]]

**What this domain tests:** whether you can take real usage, cost and latency data from a running Claude fleet, find the constraint that actually binds, and pick the lever that moves it: routing, caching, batch, budgets, or latency engineering. It does not test whether you know price lists (~5 scored items, 60 × 8%).
**Builds on (assumed from Foundations):** model tiers, the order of cost levers, `cache_control` basics, Batch ≈ 50% off, streaming for TTFT. This note covers the **fleet-scale** judgment on top of that.

> [!info] The one rule for this domain
> **Model it, then measure it, then change one lever.** An answer that optimizes before it has a cost model or a latency breakdown is almost always a distractor.

## 6.1 Cost Architecture at Scale
> *Guide:* "Evaluating fleet-level optimization strategies using usage and cost data, including cost modeling and forecasting, model routing and cascades across the Claude model family, caching strategy and cache diagnostics, batch-versus-realtime economics, and per-tenant budget enforcement."

### Cost modeling and forecasting
**Explained simply:** a cost model is a spreadsheet that explains last month's bill line by line. Once it explains the past, you can forecast the future and see which lever is worth pulling.

Every request's cost breaks into four token buckets, each with its own price multiplier. All of them are reported in the response `usage` object:

| Bucket | `usage` field | Relative price (vs base input) |
|---|---|---|
| Uncached input | `input_tokens` | 1× |
| Cache write | `cache_creation_input_tokens` | ≈1.25× (5-min TTL) · ≈2× (1-h TTL) |
| Cache read | `cache_read_input_tokens` | ≈0.1× |
| Output (incl. thinking) | `output_tokens` | several × input (check current pricing) |

**Decision rules**
- Attribute cost **per feature, per tenant, per model, per agent step**. A fleet total hides which workload is growing.
- Forecast = volume trend × tokens per request × mix of models × cache hit rate × batch share. Each of these is a lever you can model on its own.
- In agent loops, cost grows with **turns × context length**. A turn-count regression can double cost with no change in traffic.
- Cost per **successful task** matters more than cost per request. A cheap model that needs three retries isn't cheap.

**Worked arithmetic** (illustrative prices: $3 / MTok input, $15 / MTok output; not current list prices):
```text
Workload: 1,000,000 requests/month · 6,000 input tokens (5,000 = stable tools+system) · 400 output
No caching:
  input  6,000 × 1M = 6,000 MTok × $3      = $18,000
  output   400 × 1M =   400 MTok × $15     =  $6,000      → $24,000
Caching the 5,000-token prefix, 95% hit rate:
  cache reads   5,000 × 950k = 4,750 MTok × $0.30 = $1,425
  cache writes  5,000 ×  50k =   250 MTok × $3.75 =   $938
  uncached tail 1,000 × 1M   = 1,000 MTok × $3    = $3,000
  output (unchanged)                               = $6,000  → ≈ $11,360 (−53%)
Moving the 40% of traffic that is async to Batch (≈50% off) saves another ≈ $2,270.
```
Takeaway: here caching beats everything else, output becomes the largest line, and output is the next thing to attack (shorter answers, lower effort, `max_tokens`).

> ⚠️ **Product note:** multipliers above are the documented pattern at the time of writing. Exact prices, cache minimum lengths and Batch discounts vary by model and platform (first-party API vs Bedrock/Vertex/Foundry), so pull them from current pricing pages for a real model.

### Model routing and cascades across Haiku, Sonnet and Opus
**Explained simply:** a router chooses the model **before** the call (triage desk). A cascade tries the cheap model **first** and escalates only when a check fails (try the junior, call the senior if needed).

| Pattern | How | Best when | Cost |
|---|---|---|---|
| **Static routing** | Feature → model (classification → Haiku) | Workloads differ clearly by task type | Lowest overhead |
| **Classifier router** | Small model or rules score difficulty, then pick tier | Mixed difficulty in one endpoint | Router call + chosen model |
| **Cascade** | Haiku answers → validator (schema, tests, confidence, judge) → escalate to Sonnet/Opus on failure | Most traffic is easy and **failure is cheaply detectable** | Cheap call + escalation rate × expensive call |

Cascade break-even: with cheap cost `C_h`, expensive cost `C_s`, escalation rate `e`, a cascade beats "always expensive" when `C_h + e·C_s < C_s`, i.e. `e < 1 − C_h/C_s`. If the cheap model costs 1/5 of the big one, the cascade pays off while fewer than ~80% of requests escalate. It also **adds latency** to every escalated request.

**Decision rules**
- The verifier is what makes a cascade work. Without a reliable, cheap check (schema validation, unit tests, calibrated confidence), escalation becomes a guess.
- Route on **eval results per segment**, not intuition: the right tier is the cheapest one that passes the quality bar *for that segment* → [[05 Evaluation Engineering & QA]].
- Re-validate routing after **every model release**. A new Haiku may absorb segments that used to need Sonnet.
- Watch for **silent quality loss**: cost drops after a routing change, and so does task success. Track both on the same dashboard → [[03 Observability & Production Monitoring]].

### Caching strategy and cache diagnostics
**Explained simply:** the cache stores the processed *beginning* of your prompt. It only hits if the beginning is **byte-for-byte identical**, so stable content goes first and anything that changes goes last.

**Strategy**
- Order: **tools → system → stable documents/examples → conversation history → new user turn**.
- Place `cache_control` breakpoints at the end of each stable block (a limited number per request; up to 4 at the time of writing). Put the breakpoint **after** the largest stable chunk.
- Pick TTL by **inter-arrival time**: 5-minute default for steady traffic, 1-hour when the same prefix recurs less often than every 5 minutes but more often than hourly (the 2× write pays for itself after a few reads).
- Mid-conversation instruction changes: append them as a new message instead of editing the system prompt, to keep the prefix intact → [[01 Advanced Agent Architecture & Orchestration]] (1.4).

**Diagnostics: low hit rate → check in this order**

| Symptom in `usage` | Likely cause | Fix |
|---|---|---|
| `cache_read` always 0, `cache_creation` every call | Something dynamic in the prefix (timestamp, request ID, user name in system) | Move dynamic values after the last breakpoint |
| Hits for some tenants, misses for others | Per-tenant content placed before the shared prefix | Shared prefix first, tenant block second (own breakpoint) |
| Random misses | Non-deterministic tool order or JSON key order | Serialize tools deterministically |
| Misses after idle periods | TTL expired | 1-h TTL, or accept it for bursty traffic |
| `cache_creation` 0 and `cache_read` 0 | Prefix below the model's minimum cacheable length, or no breakpoint | Lengthen the stable block or check placement |
| Hit rate drops after a deploy | Prompt or tool-schema change rewrote the prefix | Expected once. If it persists, a per-request value got into the prefix |

> [!example] Cache hit rate metric
> Prefix hit rate `= cache_read / (cache_read + cache_creation)`; share of input served from cache `= cache_read / (cache_read + cache_creation + input_tokens)`. Track both per route and alert on drops; a fall from 90% to 10% can double cost overnight with no traffic change.

### Batch vs realtime economics
**Explained simply:** Batch is the overnight post. It's half price, and nobody is waiting for it.

| Use Batch (Message Batches API) | Stay realtime |
|---|---|
| Nightly enrichment, backfills, eval runs, bulk classification, embeddings-adjacent prep | A user or a blocking pipeline step is waiting |
| Results tolerated within hours (up to 24 h) | SLO in seconds |
| Large volumes that would otherwise fight realtime traffic for rate limits | Interactive agent loops (each turn depends on the last) |

- Batch and caching **stack**: share a prefix across batch items.
- Batch also gives **rate-limit relief**: moving async work off the realtime quota protects the interactive SLO. Sometimes that, not the discount, is the binding constraint → [[02 Production Integration, Reliability & Knowledge Grounding]] (2.2).
- Batch is a bad fit for multi-turn agent work, because each turn waits on the previous one.

### Per-tenant budget enforcement
**Explained simply:** each customer gets a prepaid card, and the gateway checks the balance before every call.

- Enforce in a **gateway / middleware** in front of the API: per-tenant token and spend budgets, rate limits and concurrency caps, with soft-limit alerts (80%) and hard limits.
- At the hard limit, **degrade** before you **deny**: switch to a cheaper tier, shorter outputs, queue to batch, or return a clear quota error.
- Attribute cost with tenant tags in your own telemetry. Workspaces / separate API keys per environment or business unit give coarse isolation; per-tenant precision belongs to your gateway.
- Agents need **per-task caps** as well (max turns, max tokens, wall-clock). A runaway loop can burn a tenant's monthly budget in an hour.

```python
def admit(tenant, est_tokens):
    b = budgets[tenant]
    if b.spent + est_cost(est_tokens) > b.hard_limit:
        return Decision.DEGRADE if b.allow_degrade else Decision.REJECT_429_QUOTA
    if b.spent > 0.8 * b.hard_limit:
        alerts.notify(tenant, "80% of monthly AI budget used")
    return Decision.ALLOW
```

> [!tip] Exam signal
> "Bill doubled, traffic flat" → **cost model + per-feature attribution** (look for turn-count growth or a cache-hit collapse). "Cache hit rate fell after deploy / is near zero" → **something dynamic entered the prefix**. "Most requests are easy, quality must hold" → **cascade with a verifier**. "Nightly / no one waiting" → **Batch**. "One tenant exhausts shared spend" → **per-tenant budgets in the gateway**.

> [!warning] Trap
> "Use Opus everywhere for safety" · "disable caching because writes cost more" · routing change judged on cost alone · cascade with no reliable failure check · Batch for an interactive feature · budgets enforced by asking the model to "be brief".

## 6.2 Latency Engineering
> *Guide:* "Analyzing the latency profile of a Claude application against a latency target, distinguishing time-to-first-token from total latency, and applying streaming, parallel tool execution, cache checkpointing, and effort-level tuning."

### TTFT vs total latency
**Explained simply:** TTFT is how long until the waiter brings *something*. Total latency is how long until the whole meal is on the table. They have different causes and different fixes.

```text
TTFT  ≈ network + queueing + prefill(uncached input tokens) + thinking before first visible token
Total ≈ TTFT + output_tokens / output_speed + Σ over agent turns (tool latency + next model turn)
```

| The target is about… | Dominant terms | Levers |
|---|---|---|
| **TTFT** (chat feels slow to start) | Prefill of a long uncached prompt, thinking first | **Streaming**, **prompt caching** (cached prefix skips prefill), shorter prompt, lower effort, smaller model |
| **Total latency** (job takes too long) | Output length, number of agent turns, serial tools | **Parallel tool calls**, fewer turns, shorter output / `max_tokens`, **lower effort**, smaller model, cache checkpointing |
| **Tail latency (p95/p99)** | Retries, 529 overload, long outliers | Timeouts, hedged/fallback calls, cap output, find outlier cohorts → [[03 Observability & Production Monitoring]] |

Measure **per span**: queue, TTFT, generation, each tool call, each turn. You can't fix what you haven't decomposed.

### Streaming
- Streaming (SSE, `stream=True`) improves **perceived** latency and TTFT for the user. It does **not** reduce total generation time or cost.
- It is required in practice for long outputs (avoids HTTP timeouts), and lets you start rendering, run TTS, or cancel early.
- Mid-stream errors and `stop_reason` arrive at the end. Your client must handle a partial response.

### Parallel tool execution
**Explained simply:** if the agent needs the weather, the calendar and the inbox, fetch all three at once instead of one after the other.

- Claude can emit **multiple `tool_use` blocks in one turn**. Execute them **concurrently** in your harness, then return **all** `tool_result` blocks together in the next user message.
- Saves both tool wall-clock (max instead of sum) and **model turns** (one round trip instead of three).
- Only for independent calls. Dependent calls stay sequential. Side-effecting tools need idempotency if you retry.
- If a harness forces one tool per turn (`disable_parallel_tool_use`) or executes them serially, that's a latency bug.

```python
tool_uses = [b for b in resp.content if b.type == "tool_use"]
results = await asyncio.gather(*(run_tool(t) for t in tool_uses))   # concurrent
messages.append({"role": "user", "content": [
    {"type": "tool_result", "tool_use_id": t.id, "content": r} for t, r in zip(tool_uses, results)]})
```

### Cache checkpointing in agent loops
**Explained simply:** in a 30-turn agent loop, each turn resends the whole history. If you move the cache breakpoint forward every turn, the model only processes the **new** part. The rest is read from cache, which is faster and cheaper.

- Put a `cache_control` breakpoint on the **latest message** each turn (incremental/conversation caching), keeping the stable tools+system breakpoint as well.
- Effect: prefill per turn ≈ new tokens only → TTFT stays flat as the conversation grows, instead of climbing.
- Compaction or context editing **rewrites** history and resets the cache, so trade context savings against cache loss → [[01 Advanced Agent Architecture & Orchestration]] (1.4).

### Effort-level tuning
- `effort` (via `output_config` on current models, with adaptive thinking) controls how much the model thinks and how thorough its output is. **Lower effort → fewer output/thinking tokens → lower TTFT for visible text, lower total latency, lower cost.**
- Tune per route with evals: classification and extraction at low effort, hard planning or debugging at high. Don't pick one effort level for the whole fleet.
- Raising effort is the quality lever. Lowering it is a latency/cost lever **only if evals hold**.

> ⚠️ **Product note:** effort levels and their names (e.g. low/medium/high and higher tiers), and which models support `output_config.effort` vs older `budget_tokens`, have changed across model generations. Check the current model docs. Latency-focused options such as faster output modes may exist for specific models/platforms.

| Latency symptom | First lever |
|---|---|
| Long silence before any text in chat | Streaming + cache the long system/tool prefix |
| TTFT grows every turn in a long session | Cache checkpointing on the latest message |
| Agent takes 40 s doing 6 lookups one by one | Parallel tool calls executed concurrently |
| Simple classification is slow and thinks a lot | Lower effort / smaller model, validated by evals |
| Output is long but users read the first paragraph | Cap output, ask for concise format |
| p99 spikes during peaks only | Capacity/backpressure and fallback, not prompt tweaks → [[02 Production Integration, Reliability & Knowledge Grounding]] |

> [!tip] Exam signal
> "Users complain it takes long **to start**" → **streaming + prefix caching (TTFT)**. "Whole task takes too long, tools run in sequence" → **parallel tool execution**. "Each turn slower than the last" → **cache checkpointing**. "Simple task, heavy thinking" → **lower effort**. "Batch to cut latency" → wrong, Batch *adds* latency.

> [!warning] Trap
> Streaming does not cut total latency or cost · Batch is never a latency fix · a bigger model or higher effort doesn't make a response faster · serializing independent tool calls "for safety" · editing the system prompt mid-session (cache reset raises TTFT) · tuning p50 when the SLO is on p95.

## Key takeaways
- Build a **cost model** from `usage` (input, cache write, cache read, output) attributed per feature, tenant, model and step before choosing any lever.
- Optimize **cost per successful task**, not cost per request; agent cost scales with turns × context.
- **Cascades** need a cheap, reliable verifier; they pay off while the escalation rate stays below `1 − C_cheap/C_expensive`.
- Route by **segment-level eval results**, and re-check routing after each model release.
- Caching: **stable prefix first**, breakpoints after the biggest stable chunk, TTL matched to inter-arrival time.
- Low cache hit rate almost always means **dynamic content in the prefix** or non-deterministic serialization.
- **Batch** = ≈50% off and rate-limit relief for work nobody waits on; it stacks with caching and is never a latency fix.
- **Per-tenant budgets** live in a gateway with soft alerts, hard caps and graceful degradation, plus per-task caps for agents.
- **TTFT ≠ total latency**: streaming and prefix caching fix TTFT; parallel tools, fewer turns, shorter output and lower effort fix total.
- **Cache checkpointing** keeps per-turn latency flat in long agent loops.
- **Effort** is tuned per route with evals, not set globally.

## Related
[[00 Home]] · [[01 Advanced Agent Architecture & Orchestration]] · [[02 Production Integration, Reliability & Knowledge Grounding]] · [[03 Observability & Production Monitoring]] · [[05 Evaluation Engineering & QA]] · [[07 Runtime Guardrails & Production Security]] · [[09 Anti-Patterns & Distractors]] · [[15 Premium Cheat Sheet]]
