---
tags: [ccdv-p, domain3]
---
# 03 Observability & Production Monitoring (12%)
Back: [[00 Home]] · Debugging: [[04 Advanced Debugging & Incident Response]] · Evals: [[05 Evaluation Engineering & QA]] · Traps: [[09 Anti-Patterns & Distractors]]

**What this domain tests:** whether you can see inside a running Claude system. That means instrumenting agent loops and tool calls so a failure can be explained, without breaking privacy commitments. It also means turning raw telemetry into SLIs, SLOs, alerts and dashboards that catch quality drift and cost blowups, and reading millions of traces as cohorts instead of one at a time. ~8 items (12% of 70).
**Builds on:** Foundations "trace each step (prompt, tool calls, latency, tokens, cost)" and "log `request-id`, check `stop_reason` and `usage`". Professional asks you to operate that at fleet scale, under ZDR and regulated-data constraints.

> [!info] The mental model
> Logs tell you **what happened**, metrics tell you **how often and how much**, and traces tell you **where in the chain**. An LLM system needs a fourth signal that classic SRE lacks: **quality**. A 200 OK with a hallucinated answer is an outage your HTTP dashboard cannot see.

---

## 3.1 Telemetry and Instrumentation
> Guide: *"Applying instrumentation practice to production Claude systems under debuggability and privacy requirements, including distributed traces for agent loops and tool calls, token and cost metrics, cache-performance diagnostics, grounding and reasoning traceability, structured log events, and content-capture configuration under privacy constraints such as zero-data-retention."*

### Distributed traces for agent loops and tool calls
**Explained simply:** one user request is a tree. The root is the task. Under it sit each model turn, each tool call that turn asked for, and each subagent with its own subtree. If you only log the final answer, you can't tell whether the model chose the wrong tool, the tool returned garbage, or the harness dropped the result.

- **One span per unit of work:** agent run (root), each model request, each tool execution, each subagent, each retrieval call, each retry attempt.
- **Propagate context** (W3C `traceparent`) across services, MCP servers and subagents, so the whole tree lands in one trace.
- **Correlate with the provider:** record the API `request-id` on the model span. It's the key for any support ticket.
- **Follow the OpenTelemetry GenAI semantic conventions** (`gen_ai.*` attributes) so backends parse spans without custom mapping.
- **Tag every span with versions:** model ID, prompt version, tool schema version, agent config version, tenant, feature. Without version tags you can't cohort after a change (3.3).

```text
agent.run  task_id=T-881 tenant=acme prompt_v=support-v42 model=claude-sonnet-5-5
├─ gen_ai.chat  turn=1  stop_reason=tool_use  in=8.2k out=310 cache_read=7.9k  1.4s
│  └─ tool.execute  name=lookup_order  status=ok  0.2s
├─ gen_ai.chat  turn=2  stop_reason=tool_use  in=8.9k out=120 cache_read=8.2k  0.9s
│  ├─ tool.execute  name=search_kb  status=ok  hits=5  0.6s     (parallel)
│  └─ tool.execute  name=get_policy status=error  timeout  5.0s  (parallel)
├─ gen_ai.chat  turn=3  stop_reason=end_turn  in=9.6k out=540  2.1s
└─ eval.online  groundedness=0.62  citation_valid=false        (async, sampled)
```

| Span attribute | Why it matters |
|---|---|
| `stop_reason` (`end_turn`, `tool_use`, `max_tokens`, `refusal`, `pause_turn`...) | Separates the failure classes. Truncation and refusal are not errors at HTTP level |
| `usage.*` tokens per turn | Cost attribution and context-growth detection |
| Tool name, input hash, status, latency, `is_error` | Was it the model's call or the tool's execution? |
| Turn index and loop iteration count | Detect runaway loops before the bill does |
| Retry attempt and fallback model | Hidden cost and quality shifts behind a "success" |

```python
from opentelemetry import trace
tracer = trace.get_tracer("support-agent")

def run_tool(block, ctx):
    with tracer.start_as_current_span("tool.execute") as span:
        span.set_attributes({"tool.name": block.name, "tool.schema_version": ctx.schema_v,
                             "tenant.id": ctx.tenant})       # no raw inputs by default
        try:
            result = TOOLS[block.name](**block.input)
            span.set_attribute("tool.status", "ok")
            return result
        except TimeoutError:
            span.set_attribute("tool.status", "timeout")
            span.set_status(trace.Status(trace.StatusCode.ERROR))
            return {"is_error": True, "error_category": "transient"}
```

> ⚠️ **Product note:** the Claude SDKs and the Claude API can emit OpenTelemetry spans natively: SDK-side spans in your process, plus API-side spans delivered to a configured destination. This was in **beta** at the time of writing, and span names and options may change. Claude Code has its own OTel telemetry (metrics and events) configured separately. The exam tests the design, not the switch names.

### Token and cost metrics
- Read `usage` on **every** response: `input_tokens`, `output_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens`.
- **Compute cost at ingest** with a versioned price table per model: cache writes cost more than base input and cache reads much less. Never estimate from character counts.
- **Dimensions:** tenant, feature, model, prompt version, environment, batch vs realtime.
- **Unit economics beat raw totals:** cost **per completed task** (including retries, fallbacks and failed attempts), not cost per request. A cheap request that needs three retries isn't cheap.
- In agent loops, **input tokens grow every turn** because history is resent. Track tokens per turn index to spot context bloat.

### Cache-performance diagnostics
**Explained simply:** caching is a prefix match. If any byte before the breakpoint changes, everything after it is rebuilt, and you pay the write premium again.

```python
def cache_hit_ratio(u):
    cached = u.cache_read_input_tokens or 0
    total_in = cached + (u.cache_creation_input_tokens or 0) + u.input_tokens
    return cached / total_in if total_in else 0.0
```

| Pattern in `usage` across repeated requests | Diagnosis |
|---|---|
| `cache_read` ≈ 0 and `cache_creation` > 0 **every time** | Prefix changes per request: timestamp or request ID in the system prompt, unsorted JSON, tool list built in a different order, per-user data above the breakpoint |
| Both are 0 | Not caching at all: no `cache_control`, or prefix below the model's minimum cacheable length |
| Hit ratio high, then drops to ~0 at one time | A deploy changed the prompt or tools, or the model ID changed (caches are model-scoped) |
| Hits only on bursts, misses after quiet gaps | TTL expiry. Consider a longer TTL or pre-warming |
| Drop after a mid-conversation change | Edited the top-level `system` or changed parameters, instead of a cache-safe mechanism |

> ⚠️ **Product note:** the API offers a beta cache-diagnosis feature that explains why a request missed the cache relative to a previous one. Exact field names and availability vary by platform. Verify in the docs.

### Grounding and reasoning traceability
- Log **which documents were retrieved** (IDs, scores, rank), **which made it into context**, and **which were cited**. That lets you tell "not retrieved" from "retrieved but ignored" (see 4.1).
- Record **citations** returned by the API and validate them (does the cited span exist in the source?).
- Record **agent decisions**: chosen tool, delegation target, escalation reason, plan steps. Store structured decision events, not free-form chain of thought.
- Thinking content may be omitted or summarized by the API. Don't design traceability that depends on a raw chain of thought.

### Structured log events
- JSON events with a fixed schema: `trace_id`, `request_id`, `tenant`, `model`, `prompt_version`, `stop_reason`, token counts, latency (TTFT and total), `tool`, `error_category`, `fallback_used`.
- **Enumerated categories, not prose:** `error_category ∈ {rate_limit, overloaded, timeout, context_exceeded, max_tokens, refusal, tool_error, schema_invalid}`. You can't aggregate free text.

### Content capture under privacy constraints (ZDR, PII, PHI)
**Explained simply:** zero-data-retention is a promise that *Anthropic* doesn't keep your content. If your own trace backend stores every prompt for 30 days, you've broken the spirit of that promise yourself.

| Mode | What is stored | Use when |
|---|---|---|
| **Metadata only** (default stance) | IDs, timing, status, tokens, versions, tool names, hashes | Regulated data, ZDR customers, all tenants by default |
| **Redacted content** | Prompt and response after PII/PHI redaction | Debugging needs text, data allows redaction |
| **Full content, sampled and access-controlled** | Raw text with short retention, restricted RBAC, audit trail | Non-sensitive tenants, opt-in debugging, eval building |
| **Hashes/fingerprints** | Hash of prompt prefix, tool input hash | Correlate duplicates or cache keys without content |

- Decide content capture **per tenant and per data class**, centrally (gateway or SDK config), not per developer.
- The backend stores content under **its own** retention. Check it meets the contract.
- **Debuggability under ZDR** comes from rich metadata (stop reason, tokens, versions, tool statuses, error categories), plus reproducing with synthetic or consented data.

> ⚠️ **Product note:** ZDR eligibility differs by feature and model (some newer models and some stateful features are not ZDR-eligible). Check the current eligibility list before promising ZDR for a design.

> [!tip] Exam signal
> "Can't tell why the agent failed" → **distributed trace: span per model turn, tool call and subagent, with version tags**. "ZDR / HIPAA customer, engineers want full prompts in traces" → **metadata-only (or redacted) capture configured per tenant**. "Cache hit rate low" → **compare `cache_read_input_tokens` vs `cache_creation_input_tokens`, find what changes in the prefix**.

> [!warning] Trap
> Logging full prompts and responses "for debugging" in a ZDR or PHI context. Tracking only HTTP errors and latency (refusals and `max_tokens` return 200). Estimating cost from text length instead of `usage`. Omitting prompt and model version from spans, which makes every later cohort analysis impossible.

---

## 3.2 Production Monitoring and Alerting
> Guide: *"Analyzing production signals from LLM-backed services to define SLIs and SLOs, design alerting and dashboards (including token and cost telemetry), and detect quality drift, behavioral regressions, and anomalous usage, including drift after model updates."*

### SLIs and SLOs for LLM services
**Explained simply:** an SLI is a measured ratio ("good events / valid events"). An SLO is the target for it ("99.5% over 28 days"). The error budget is what's left to spend. LLM services need **quality SLIs** next to the classic ones.

| SLI family | Example SLI | Example SLO shape |
|---|---|---|
| Availability | Requests that return a usable answer (not 5xx, not a timeout) / all | 99.9% / 28d |
| Latency | p95 **TTFT** for chat; p95 **task completion time** for agents | p95 TTFT < 1.5 s |
| Completeness | Responses **not** ending in `max_tokens` / all | ≥ 99% |
| Refusal | Unexpected refusals on in-policy traffic / all | ≤ 0.5% |
| Quality | Sampled responses passing a **calibrated** judge or rubric | ≥ 92% weekly |
| Groundedness | Sampled RAG answers fully supported by sources | ≥ 95% |
| Task success (agentic) | Tasks reaching a verified end state, no human rescue | ≥ 85% |
| Format | Outputs passing schema validation on first try | ≥ 99.5% |
| Efficiency | Cost per completed task; cache hit ratio | Budget band, not a hard SLO |

- Quality SLIs come from **sampled online evaluation** (5.3). They're statistical, so the SLO window must contain enough samples for the confidence you need.
- Define SLIs **per route or task type**, not one global number. A global average hides a broken tenant or language.

### Alerting and dashboards
- **Alert on symptoms that hurt users and burn the error budget**, using multi-window burn-rate alerts (fast burn pages, slow burn tickets). Don't alert on every 429.
- **Leading indicators** to watch rather than page on: rising retry rate, fallback rate, loop iterations per task, tokens per task, queue depth.
- **Cost alerts** are first-class: spend per tenant versus budget, tokens per task versus baseline, sudden output-token growth.

| Dashboard row | Panels |
|---|---|
| Traffic and health | RPS, error rate by `error_category`, 429/529 rate, fallback rate |
| Latency | TTFT and total p50/p95/p99, per model and route |
| Tokens and cost | Input/output/cache-read/cache-write tokens, cost per task, top tenants, budget burn |
| Cache | Hit ratio by route, cache writes per hour |
| Quality | Online judge pass rate, groundedness, refusal rate, `max_tokens` rate, thumbs-down rate |
| Agent behavior | Turns per task, tool error rate per tool, escalation rate |

### Drift, behavioral regressions and anomalous usage
- **Quality drift:** slow decline in a quality SLI. Causes include input distribution shift (new product, new language), stale retrieval index, upstream data changes, or a model or prompt change.
- **Drift after model updates:** a new model version (or switching an alias to a new snapshot) can change length, format adherence, tool-call habits, refusal rate and verbosity. **Pin model IDs in production**, treat any model change as a release with evals, and **annotate dashboards with deploy markers** (model, prompt, tool versions) so a step change has an obvious suspect.
- **Behavioral regression signals:** output length distribution shift, schema failure rate, tool-selection mix shift, refusal rate jump, turns per task.
- **Anomalous usage:** per-tenant token spikes, unusual hours, repeated near-identical prompts (scraping or a client loop), sudden prompt-injection markers, a runaway agent loop. Use per-tenant baselines, not global thresholds.

```python
# Simple drift check: compare this week's sampled quality to a frozen baseline
from scipy.stats import chi2_contingency
table = [[base_pass, base_fail], [week_pass, week_fail]]
_, p, _, _ = chi2_contingency(table)
if p < 0.01 and week_rate < base_rate - 0.03:
    open_ticket("quality drift", cohort=route, deploy_markers=recent_changes())
```

> [!tip] Exam signal
> "Users complain quality dropped, dashboards all green" → **add quality SLIs (sampled judge, groundedness, refusal and `max_tokens` rates)**. "Behavior changed after a model update" → **pinned versions + deploy markers + post-update drift comparison against the baseline**. "One tenant's spend tripled overnight" → **per-tenant cost anomaly alerting + budget enforcement**.

> [!warning] Trap
> SLOs on availability and latency only. Paging on raw error counts instead of burn rate. One global quality number. Using a floating model alias in production, then being surprised by drift. An uncalibrated judge as the quality SLI (see 5.2).

---

## 3.3 Trace Analysis at Scale
> Guide: *"Analyzing high-volume trace data using sampling strategies, aggregation, and failure-cohort analysis to surface and quantify systemic issues that are not visible in individual traces."*

### Sampling strategies
**Explained simply:** you can't keep or read every trace. The sampling rule decides which failures you'll ever see.

| Strategy | How | Strength | Weakness |
|---|---|---|---|
| **Head-based** | Keep X% decided at the root span | Cheap, simple, unbiased for averages | Misses rare errors and slow tails |
| **Tail-based** | Decide after the trace completes | Keeps all errors, slow traces, refusals, `max_tokens`, low judge scores | Needs a collector buffer; biased sample, so don't compute rates from it |
| **Stratified** | Fixed quota per tenant, route, language or model | Small segments stay visible | Needs reweighting for global estimates |
| **Always-keep rules** | 100% for incidents, new deploy canaries, flagged users | Full fidelity where it matters | Volume control needed |

- **Common production combination:** head-sample a baseline for unbiased rates, tail-keep every anomaly, stratify for small cohorts.
- Compute **rates** from the unbiased sample (or reweight); use the tail sample to **explain** failures.

### Aggregation and failure-cohort analysis
**Explained simply:** one trace shows *a* failure. A cohort shows *the* failure: "refusals are 4x higher for Portuguese tickets on prompt v42 since Tuesday's model update".

1. **Define failure** precisely (an enumerated `error_category`, a low judge score, `max_tokens`, an escalation).
2. **Slice by dimensions:** model, prompt version, tool, tenant, language, input length bucket, turn count, retrieval hit count, time and deploy.
3. **Compare failure rates per cohort against the baseline**, with sample sizes and confidence intervals.
4. **Cluster failure content** (where capture allows) to name failure modes. Embedding clusters or LLM-assisted labeling of sampled failures work here, then confirm with humans.
5. **Quantify impact:** affected users, cost, SLO budget consumed. That sets priority.
6. **Feed back:** each confirmed cohort becomes regression eval cases (5.1) and a monitor (3.2).

```sql
SELECT prompt_version, model, lang,
       COUNT(*)                                            AS n,
       AVG(CASE WHEN stop_reason='refusal'    THEN 1 ELSE 0 END) AS refusal_rate,
       AVG(CASE WHEN stop_reason='max_tokens' THEN 1 ELSE 0 END) AS trunc_rate,
       AVG(turns)                                          AS avg_turns
FROM agent_runs
WHERE ts > now() - interval '7 days'
GROUP BY 1,2,3
HAVING COUNT(*) > 200
ORDER BY refusal_rate DESC;
```

| What you see in one trace | What cohort analysis reveals |
|---|---|
| "This answer was truncated" | Truncation is 12% for inputs > 50k tokens, ~0% otherwise → output budget scales badly with input |
| "Tool call timed out" | One MCP server's p99 doubled after its deploy; 30% of agent failures trace to it |
| "Agent looped 25 turns" | Loops cluster on one tool whose error message is ambiguous |
| "Hallucinated policy" | Only on docs indexed after the chunker change; retrieval recall dropped for those docs |

> [!tip] Exam signal
> "Issue not visible in individual traces", "intermittent", "some users" → **aggregate + failure-cohort analysis across version, tenant, input dimensions**. "Sampling drops the rare errors we need" → **tail-based sampling (keep errors, slow, refusals) + head sample for rates**.

> [!warning] Trap
> Root-causing from one vivid trace. Computing a failure *rate* from a tail-based sample (it's biased toward failures). Sampling uniformly and losing small tenants or languages. Cohorting without version tags because they were never recorded (that's a 3.1 failure).

---

## Key takeaways
- Trace the **agent loop as a tree**: a span per model turn, tool call, subagent and retrieval, with `request-id`, `stop_reason`, `usage` and **version tags** on every span.
- Cost comes from `usage`, priced per model, reported **per completed task** and per tenant.
- **Cache health = `cache_read_input_tokens` vs `cache_creation_input_tokens`.** Writes every time means something in the prefix changes.
- Traceability for grounding = retrieved → in-context → cited, logged as structured IDs, not raw chain of thought.
- **Content capture is a per-tenant policy**: metadata-only by default under ZDR, PII or PHI. Redacted or sampled content only where allowed.
- LLM SLOs need **quality SLIs** (judge pass rate, groundedness, task success) plus `max_tokens` and refusal rates. Those all return HTTP 200.
- Alert on **burn rate and user-facing symptoms**. Treat cost anomalies per tenant as first-class alerts.
- **Pin models, mark deploys, compare against a baseline** to catch drift after a model update.
- **Head-sample for rates, tail-sample for failures, stratify for small cohorts.**
- Systemic problems show up in **cohorts**, not single traces, and each confirmed cohort becomes an eval case and a monitor.

## Related
[[00 Home]] · [[02 Production Integration, Reliability & Knowledge Grounding]] · [[04 Advanced Debugging & Incident Response]] · [[05 Evaluation Engineering & QA]] · [[06 Cost & Latency Optimization at Scale]] · [[07 Runtime Guardrails & Production Security]] · [[08 Agent Fleet Operations for Software Delivery]] · [[09 Anti-Patterns & Distractors]] · [[15 Premium Cheat Sheet]]
