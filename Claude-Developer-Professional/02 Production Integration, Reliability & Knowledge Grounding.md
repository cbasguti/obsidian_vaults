---
tags: [ccdv-p, domain2]
---
# 02 Production Integration, Reliability & Knowledge Grounding (20%)
Back: [[00 Home]] · Traps: [[09 Anti-Patterns & Distractors]] · Review: [[15 Premium Cheat Sheet]]

**What this domain tests:** the heaviest domain (about 12 scored items). Can you keep a Claude integration up under load, fail over without making things worse, change models, prompts and MCP tools without breaking production, and keep answers grounded in real sources? Four skills:
- **2.1 Reliability Engineering for Claude Services**: retries, circuit breakers, degradation, fallbacks that **classify the failure first**, platform parity.
- **2.2 Scale and Throughput Management**: rate limits, queues, backpressure, batch, multi-tenant quotas, capacity, the **binding constraint**.
- **2.3 Production MCP and Change Management**: remote MCP and auth, tool/schema versioning, migration testing, gateways, prompt versioning, **progressive rollout with rollback**.
- **2.4 Retrieval and Knowledge Grounding at Scale**: agentic search vs RAG, chunking, hybrid search, reranking, citations, **diagnosing retrieval by stage**.

> [!info] Assumed from Foundations
> HTTP error codes and which are retryable, SDK default retries, `stop_reason` values, Batch API basics, prompt caching basics, MCP primitives and transports. See the Foundations vaults and the Foundations recap in [[15 Premium Cheat Sheet]]. This note covers the operating judgment on top.

---

## 2.1 Reliability Engineering for Claude Services
> Guide: *evaluating and applying resilience patterns for production Claude integrations, including retry and backoff design, circuit breakers, graceful degradation, and cross-model, cross-region, and cross-platform fallbacks that distinguish rate limits from safety refusals from context-window stops while respecting per-platform feature parity.*

### Classify before you react
**Explained simply:** a doctor doesn't give every patient the same pill. "The call didn't give me what I wanted" has at least five different causes, and each has its own treatment. A single retry path for all of them is the design bug.
| Signal | Class | Correct handling | Retrying unchanged does… |
|---|---|---|---|
| **429** `rate_limit_error` with `retry-after` | Transient: your quota | Wait `retry-after`, backoff + jitter, smooth load (2.2) | Works, after the wait |
| **429** from a spend cap (no `retry-after`) | Account limit | Alert, stop, raise the limit | Nothing until access resumes |
| **529** `overloaded_error`, **500** | Transient: provider side | Backoff + jitter, circuit breaker, then region/platform/model fallback | Often works; storms if unbounded |
| **400 / 401 / 403 / 404 / 413** | Your request is wrong | Fix it; alert | Fails forever |
| `stop_reason: max_tokens` | Output budget too small | **Raise `max_tokens`** or continue from the partial output | Reproduces the same cut |
| `stop_reason: model_context_window_exceeded` / prompt too long | Context full | Compact, trim, retrieve less | Fails again |
| `stop_reason: refusal` | Safety decline | **Safety-handling path**: user message, review queue, or a sanctioned fallback | Usually declines again, costs again |
| `stop_reason: pause_turn` | Long server-tool turn paused | Send the turn back to continue | Not an error |

> ⚠️ Product note: some newer models offer **server-side fallbacks** for classifier refusals (the API retries certain refusal categories on a recommended model, configured by a beta parameter), with SDK middleware for platforms that lack it, and some models have no fallback at all. That *is* a safety-handling path, scoped by refusal category. It is different from blindly re-sending every failure to another model. Check current docs for categories, platforms and billing.

### Retry and backoff design
- **Exponential backoff with jitter**, honoring `retry-after` when present.
- **Retry budget**: cap attempts per request *and* the share of traffic that is retries (for example, retries may not exceed a small fraction of total calls). Without a budget, retries turn an incident into an outage.
- **Don't stack retry layers**: the SDK already retries (2 times by default). SDK retries × your retries × fallback retries multiplies load and latency. Pick one layer to own retries.
- Retry only **idempotent** work, or work protected by idempotency keys (see [[01 Advanced Agent Architecture & Orchestration]] 1.2).

### Circuit breakers and graceful degradation
**Explained simply:** if the bridge is down, stop sending trucks at it. Close the road, take the detour, and send one scout every few minutes to check if it's fixed.
| Breaker state | Behavior |
|---|---|
| Closed | Calls flow; count failures per dependency (model × region × platform) |
| Open | After N consecutive transient failures, stop calling; go straight to fallback/degraded mode |
| Half-open | After a cool-down, let a few probe calls through; close if they succeed |

- Breakers trip on **transient** classes only (429-with-retry-after, 529, 5xx, timeouts). A refusal or a `max_tokens` stop must never trip a breaker: the dependency is healthy.
- **Degradation ladder:** same model other region → same model other platform → smaller model with a validated prompt → cached or templated answer → honest "try again later". Each step needs its own eval evidence.

### Cross-model, cross-region, cross-platform fallbacks and parity
- **Model IDs differ** per platform (Bedrock uses an `anthropic.` prefix; Vertex uses bare IDs and its own regions). Keep a mapping table, don't hardcode.
- **Feature parity is not guaranteed**: beta features, server tools, Batch, Files, Managed Agents and some newer parameters may be missing or behind on a given cloud platform. A fallback request that uses an unsupported feature fails with a 400, at the worst moment.
- **Quotas and caches are separate**: the fallback platform has its own rate limits, and a fallback starts with a **cold prompt cache** (caches are per model), so cost and latency jump.
- **Behavior differs by model**: a fallback model needs its own prompt version and eval pass. Untested fallbacks are a hidden failure mode.

```python
import random, time, anthropic

def call_with_policy(client, req, breaker, fallback, safety_path):
    for attempt in range(4):
        if breaker.is_open():
            return fallback(req)                              # skip the dead dependency
        try:
            r = client.messages.create(**req)
        except anthropic.RateLimitError as e:                 # 429
            ra = e.response.headers.get("retry-after")
            if ra is None:
                raise                                         # spend cap: alert, don't loop
            time.sleep(float(ra) + random.random()); continue
        except anthropic.APIStatusError as e:
            if e.status_code in (500, 529):                   # transient provider error
                breaker.record_failure()
                time.sleep(min(2 ** attempt, 20) + random.random()); continue
            raise                                             # 400/401/403/404/413: fix, don't retry
        breaker.record_success()
        if r.stop_reason == "max_tokens":                     # budget too small, not a failure to retry
            req = {**req, "max_tokens": min(req["max_tokens"] * 2, 64000)}; continue
        if r.stop_reason == "refusal":
            return safety_path(req, r)                        # never the generic retry path
        if r.stop_reason == "model_context_window_exceeded":
            req = compact(req); continue                      # shrink input, then retry
        return r
    return fallback(req)
```
(Pass `max_retries=0` to the client if this function owns retries, so layers don't stack. Large `max_tokens` values should use streaming.)

### Worked example: official sample question 1 (stop-condition branching)
**Scenario (paraphrased from the exam guide):** a fallback policy retries *any* failure against a second model with exponential backoff. After a model update, cost spikes and users get short fallback responses. Traces show three stop conditions flowing through the same retry path: rate-limit errors, max-output-length stops, and model declines.

**Step 1, classify the evidence.** Three different classes are in one path:
- Rate limits → transient. Retrying is right, but only after backoff, on the same model.
- Max-output-length stops → the output budget is too small. Sending the same request to a second model with the same budget produces another truncated, *short* answer. That explains the short fallback responses.
- Declines → safety. Re-sending a declined request to another model spends tokens again and may route around a safety control. That explains part of the cost spike.

**Step 2, find the root cause.** Not the model update itself, not the number of retries: the **undifferentiated retry path**. The update just changed the mix of stop conditions and exposed it.

**Step 3, judge the options.**
| Option | Verdict | Why |
|---|---|---|
| **Branch on the stop condition**: back off and retry rate limits, raise the output budget on length stops, route declines to a safety-handling path | ✅ The guide's answer | Fixes the root cause; each class gets its proportionate treatment |
| Increase retry count / backoff ceiling | ❌ | Amplifies cost; length stops and declines still fail |
| Permanently reroute all traffic to the fallback model | ❌ | Trades one problem for another; the same misclassification continues there |
| Disable the fallback | ❌ | Removes resilience for the genuinely transient case |

**Lesson:** when a stem lists several failure types sharing one handler, the answer **separates them**.

> [!tip] Exam signal
> "Same retry for all errors", "cost rose after fallback", "fallback answers are short" → **branch on error type / `stop_reason`**. "`max_tokens` in traces" → **raise the output budget or continue**. "Model declined" → **safety path**. "529 storms" → **backoff + jitter + circuit breaker + fallback**. "Fallback to Bedrock/Vertex failed" → **feature parity / model ID mapping**.

> [!warning] Trap
> "Add more retries" or "retry on a bigger model" sounds resilient but multiplies cost and never fixes a non-transient class. Also wrong: tripping a circuit breaker on refusals or `max_tokens` (the service is healthy) and assuming a fallback platform supports every beta feature you use.

---

## 2.2 Scale and Throughput Management
> Guide: *analyzing rate-limit strategy, queueing and backpressure, batch pipeline design, multi-tenant quota and isolation, and capacity planning for high-volume Claude workloads, and identifying whether rate limits, token throughput, or batch economics is the binding constraint.*

### Find the binding constraint first
**Explained simply:** a highway with one narrow bridge doesn't get faster by widening the on-ramps. Find the bridge.
| Evidence | Binding constraint | Lever |
|---|---|---|
| 429s while token usage is low; many small calls | **Requests per minute** | Fewer, larger calls; consolidate steps; request more limit |
| 429s on input tokens; long prompts, repeated prefixes | **Input tokens per minute** | Prompt caching of the stable prefix, trim context, retrieve less |
| 429s on output tokens; long generations | **Output tokens per minute** | Tighter output length, lower effort, structured output |
| No 429s, but bill too high for offline work | **Batch economics** | Move latency-tolerant work to the Batch API |
| No 429s, users still wait | **Latency**, not throughput | See [[06 Cost & Latency Optimization at Scale]] |

- Limits are tracked **per model** (and per organization/workspace), as requests per minute, input tokens per minute and output tokens per minute. Read the rate-limit response headers to see which one you are hitting.

> ⚠️ Product note: for most current models, cached input tokens read from the prompt cache don't count toward the input-token rate limit, which makes caching a throughput lever as well as a cost lever. Verify for your model and platform; cloud platforms set their own quotas.

### Queueing and backpressure
- Put a **bounded queue** with a **concurrency limit** in front of the API. When full, **shed or defer** (return 429 with `retry-after` to your own clients, or move work to batch). An unbounded queue just converts an outage into a latency outage.
- **Admission control by priority**: interactive traffic before background, paying tenants before free tier.
- Use the provider's `retry-after` and remaining-capacity headers to **adapt** the concurrency limit instead of hammering until 429.

```python
import asyncio
class TenantGate:
    def __init__(self, per_tenant_concurrency: int, queue_max: int):
        self.sems, self.limit = {}, per_tenant_concurrency
        self.queue = asyncio.Queue(maxsize=queue_max)          # bounded: backpressure, not memory growth

    def admit(self, tenant: str, job) -> bool:
        try:
            self.queue.put_nowait((tenant, job)); return True
        except asyncio.QueueFull:
            return False                                       # caller returns 429 + retry-after, or defers to batch

    async def run(self, tenant, job):
        sem = self.sems.setdefault(tenant, asyncio.Semaphore(self.limit))
        async with sem:                                        # one tenant can't take every slot
            return await job()
```

### Batch pipeline design
- Batch is for work **nobody is waiting on** (nightly classification, backfills, eval runs): roughly half the price, results within 24 hours, often much sooner.
- Design rules: stable `custom_id` per item, results **matched by `custom_id`** (they come back in any order), **resubmit only** `errored`/`expired` items, keep batches within size limits, and checkpoint which batches are in flight.
- Combine batch with **prompt caching** for shared prefixes. Don't use batch for anything with a user-facing latency SLO.

### Multi-tenant quota and isolation
**Explained simply:** an apartment building with one water main needs a meter and a valve per apartment, or one leaking flat floods everyone.
- **Per-tenant quotas** (requests, tokens, spend) enforced at your **gateway**, before the shared provider limit is reached. The noisy-neighbor symptom: one tenant's spike produces 429s for everyone.
- **Isolation options**, from soft to hard: per-tenant limits in the gateway → separate workspaces (own keys, limits and spend caps) → separate accounts or platforms for regulated tenants.
- **Cost allocation**: tag every call with tenant, feature, prompt version and model so spend is attributable (see [[03 Observability & Production Monitoring]]).

### Capacity planning
- Forecast **peak** requests and tokens: `peak RPM × (avg input + avg output tokens)` per model, plus headroom for retries and fallback traffic.
- Request higher limits **ahead** of launches. Plan the fallback platform's quota too: a failover that lands on a smaller quota fails over into 429s.

> [!tip] Exam signal
> "One tenant causes 429s for all" → **per-tenant quotas at the gateway**. "Nightly job is expensive" → **Batch API**. "429s on input tokens with a large repeated prompt" → **prompt caching**. "Queue grows until the service falls over" → **bounded queue + backpressure / load shedding**.

> [!warning] Trap
> "Request a higher rate limit" as the first answer when the stem shows a noisy tenant, an uncached repeated prefix or latency-tolerant work running in real time. Raising the ceiling doesn't fix the shape of the load. Also wrong: batch for interactive traffic.

---

## 2.3 Production MCP and Change Management
> Guide: *applying production MCP operation and change-management practice to MCP server deployments, model version migrations, and prompt updates, including remote MCP deployment and authentication, tool and schema versioning, migration testing against breaking behavior changes, platform-specific configuration parity and gateway/routing architectures, prompt versioning, and progressive rollout with rollback.*

### Remote MCP deployment and authentication
- Remote servers use **Streamable HTTP** with **OAuth**: short-lived, **least-privilege scoped** tokens, per-user consent where the server acts for a user, never a shared static key baked into config.
- Run servers like any production service: health checks, autoscaling, timeouts, structured errors, tracing, and an **allowlist** of which servers each agent may reach (see [[07 Runtime Guardrails & Production Security]]).
- Pin server **versions**; an upstream server update is a change to your agent's behavior.

> ⚠️ Product note: the Messages API can connect to remote MCP servers directly (an MCP connector declared alongside an MCP toolset entry, under a beta header); Claude Code and the Agent SDK configure MCP servers in settings. Field names and betas change; check current docs.

### Tool and schema versioning
**Explained simply:** a tool schema is an API contract with a very literal client. Rename a field and the client keeps sending the old one.
| Change | Safe? | How to ship |
|---|---|---|
| Add an **optional** parameter or output field | Usually | Additive change, eval, roll out |
| Rename/remove a parameter, change a type, make a field required | **Breaking** | New tool name or version (`search_v2`), keep the old one during a deprecation window |
| Rewrite a tool **description** | Behavior change | Eval tool-selection accuracy; descriptions steer routing |
| Change error format | Breaking for recovery logic | Version it like the schema |

### Model version migrations
- Run the **full eval suite** on the new model before any traffic, looking for **breaking behavior changes**: output format, tool-call patterns, refusal rate, verbosity, latency and **token counts** (a new tokenizer changes cost for the same text).
- Check **API surface changes** too: removed or renamed parameters, defaults that moved (for example effort or thinking defaults), stop reasons your code doesn't handle.
- Retune the prompt for the new model; prompts tuned for an older model are often over-prescriptive.
- Ship it as a **progressive rollout** with the old model as the rollback target.

### Prompt versioning, gateways and platform parity
- **Prompts are code**: stored in a registry, immutable versions, reviewed, eval-gated in CI, and the **version ID logged on every trace**.
- A **gateway** centralizes auth, quotas, routing, fallback, logging and cost tagging. It is the one place to flip a canary, a rollback or a failover.
- **Platform config parity**: the gateway maps logical names ("support-model") to per-platform model IDs and per-platform feature flags, so the same release behaves the same on first-party API, Bedrock and Vertex, or fails loudly where a feature is missing.

### Progressive rollout with rollback
**Explained simply:** test the new recipe on one table before the whole restaurant, and keep the old recipe on the counter.
- Stages: **offline evals → shadow** (new version runs, answer discarded, outputs compared) **→ canary** (small % of live traffic) **→ ramp → 100%**.
- **Rollback criteria are written before the rollout**: error rate, refusal rate, `max_tokens` rate, quality SLI, cost per request, latency. Breach → automatic rollback = flip the pointer to the previous version.
- Change **one thing at a time** (prompt *or* model *or* tool schema) so a regression has one suspect.

```python
import hashlib
RELEASES = {"support": {"stable": {"prompt": "support@41", "model": "claude-sonnet-5-5"},
                        "canary": {"prompt": "support@42", "model": "claude-sonnet-5-5"},
                        "canary_pct": 5}}

def route(feature: str, tenant_id: str) -> dict:
    rel = RELEASES[feature]
    bucket = int(hashlib.sha256(f"{feature}:{tenant_id}".encode()).hexdigest(), 16) % 100
    arm = "canary" if bucket < rel["canary_pct"] else "stable"   # sticky per tenant
    return {**rel[arm], "arm": arm}        # log arm + prompt version on every trace; rollback = canary_pct = 0
```

> [!tip] Exam signal
> "Migrating to a new model" → **eval suite + shadow/canary + rollback**. "Changing an MCP tool's parameters" → **versioned tool, additive change, deprecation window**. "Can't tell which prompt produced a bad answer" → **prompt registry + version ID in traces**. "Same app behaves differently on Bedrock" → **gateway config parity / feature mapping**.

> [!warning] Trap
> "The new model scores better on public benchmarks, switch all traffic" skips your own evals and rollout. Also wrong: editing a tool schema in place "because the model will adapt", and shipping a prompt and a model change in the same release.

---

## 2.4 Retrieval and Knowledge Grounding at Scale
> Guide: *evaluating retrieval architecture for knowledge-grounded production applications, including agentic search versus RAG tradeoffs, chunking and embedding strategy, hybrid search, and reranking, and designing grounding practices such as source citation, uncertainty declaration, and confidence signals, and diagnosing retrieval-quality failures by stage.*

### Agentic search vs RAG
**Explained simply:** RAG is a librarian who hands you the five most likely pages instantly. Agentic search is a researcher who walks the stacks, reads, and goes back for more. Slower and pricier, but finds things a single lookup misses.
| Choose | When | Cost |
|---|---|---|
| **RAG** (pre-built index, one retrieval) | Large, fairly stable corpus; single-hop questions; tight latency | Cheap, fast; misses multi-hop and fresh data |
| **Agentic search** (model issues searches, reads, iterates) | Code, fast-changing data, multi-hop questions, exact lookups via grep/SQL | More tokens and latency; more accurate on hard queries |
| **Hybrid** | RAG first pass, agentic follow-up when confidence is low | Pay for agentic only on the hard tail |

### Chunking and embedding strategy
- Chunk on **document structure** (sections, headings, functions), not fixed character counts that split tables mid-row. Add modest overlap.
- **Contextualize chunks**: prepend document title, section path and a short summary so an isolated chunk still means something.
- Choose embeddings for the **domain and languages**. Changing the embedding model means **re-embedding and a new index version**: never mix vectors from two models in one index.

### Hybrid search and reranking
- **Embeddings miss exact tokens** (IDs, error codes, SKUs, acronyms). **Hybrid** = keyword/BM25 + vector search, fused (for example reciprocal rank fusion).
- **Reranking**: retrieve a wide top-k cheaply, then rerank with a stronger model and pass only the best few. It fixes "the right chunk was retrieved but ranked 30th".

### Grounding practices
- **Source citation**: pass sources as `document` blocks with citations enabled, so answers carry cited spans you can verify and display.
- **Uncertainty declaration**: the prompt allows, and evals reward, "the sources don't say". An answer that never says "not found" is a hallucination risk.
- **Confidence signals**: retrieval scores, citation coverage (share of claims with a citation), agreement across sources. Low confidence → abstain, ask, or escalate.

```python
docs = [{"type": "document", "source": {"type": "text", "media_type": "text/plain", "data": c["text"]},
         "title": c["source_id"], "citations": {"enabled": True}} for c in reranked[:5]]
r = client.messages.create(
    model="claude-sonnet-5-5", max_tokens=4000,
    system="Answer only from the documents. If they don't contain the answer, say so.",
    messages=[{"role": "user", "content": [*docs, {"type": "text", "text": question}]}])
cited = [blk for blk in r.content if blk.type == "text" and getattr(blk, "citations", None)]
```

> ⚠️ Product note: citations can't be combined with structured outputs in the same request, and search-result content blocks offer a similar citation path for RAG results. Check current docs.

### Diagnosing retrieval-quality failures by stage
**Explained simply:** when the answer is wrong, walk the pipeline from the start and find the first stage where the right fact went missing. Fix that stage, not the prompt.
| Stage | Question | Measure | Typical fix |
|---|---|---|---|
| 1 Ingestion | Is the document in the corpus, current? | Coverage audit | Fix ingestion, freshness jobs |
| 2 Chunking / indexing | Is the fact intact in one chunk? | Inspect chunks | Structure-aware chunking, context headers |
| 3 Retrieval | Is the right chunk in the top-k? | **Recall@k** | Hybrid search, better embeddings, query rewriting |
| 4 Ranking | Is it near the top? | Precision@k, MRR | Reranker |
| 5 Context assembly | Did it reach the prompt? | Trace of passed chunks | Token budget, dedupe, ordering |
| 6 Generation | Did the model use it faithfully? | **Groundedness**, citation accuracy | Grounding prompt, citations, abstention |

- If stages 1–5 pass and the answer is still wrong, it's a generation (faithfulness) problem. If the right chunk never arrived, **no prompt change can fix it**. Log retrieved IDs and scores per request so this walk is possible (see [[03 Observability & Production Monitoring]], [[05 Evaluation Engineering & QA]]).

> [!tip] Exam signal
> "Exact IDs / error codes aren't found" → **hybrid search**. "Right document retrieved but answer still wrong" → check **ranking and groundedness**. "Answers invent facts" → **citations + uncertainty declaration**, then diagnose by stage. "Multi-hop or fast-changing data" → **agentic search**.

> [!warning] Trap
> "Use a bigger model" or "rewrite the prompt" when recall@k shows the right chunk was never retrieved. Also wrong: "stuff more chunks into the context" (dilutes attention, raises cost) instead of reranking.

---

## Key takeaways
- **Classify before reacting**: rate limit, overload, bad request, `max_tokens`, context full and refusal each have their own handling.
- `max_tokens` → **raise the budget or continue**; refusal → **safety path**; context full → **compact/trim**. None of these is fixed by retrying unchanged.
- Retries need **backoff + jitter, `retry-after`, a retry budget, and one owning layer**.
- Circuit breakers trip on **transient** failures only, then degrade down a **tested** ladder.
- Fallbacks must respect **per-platform parity**: model IDs, features, quotas, cold caches.
- Find the **binding constraint** (RPM, input TPM, output TPM, batch economics, latency) before optimizing.
- **Bounded queues + backpressure**, **per-tenant quotas at the gateway**, batch for work nobody waits on.
- Tool schemas and prompts are **versioned contracts**; breaking changes get new versions and deprecation windows.
- Model migrations go **evals → shadow → canary → ramp**, with rollback criteria written beforehand; one change at a time.
- RAG vs agentic search is a **cost/latency vs accuracy** trade; hybrid + reranking fix most recall/precision problems.
- Grounding = **citations, uncertainty declaration, confidence signals**.
- Diagnose retrieval **stage by stage**; fix the first stage that lost the fact.

## Related
- [[01 Advanced Agent Architecture & Orchestration]] (idempotency, checkpoints, context policy)
- [[03 Observability & Production Monitoring]] (stop-reason and 429 SLIs, cost tagging)
- [[04 Advanced Debugging & Incident Response]] (rollback first, then root cause)
- [[05 Evaluation Engineering & QA]] (migration evals, retrieval metrics)
- [[06 Cost & Latency Optimization at Scale]] (batch economics, caching)
- [[07 Runtime Guardrails & Production Security]] (refusal handling, MCP allowlists, OAuth scopes)
- [[08 Agent Fleet Operations for Software Delivery]] (gateway routing for coding agents)
- [[09 Anti-Patterns & Distractors]] · [[15 Premium Cheat Sheet]]
