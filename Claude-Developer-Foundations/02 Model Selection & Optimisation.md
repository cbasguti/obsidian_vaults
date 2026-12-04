---
tags: [ccdv-f, domain5]
---
# 02 Model Selection & Optimisation (16.8%)
Back: [[00 Home]]

## LLM fundamentals
- **Token** ≈ ~4 chars English; billed per input & output token; **output costs more** than input
- **Context window** = input + output must fit; exceeding → error/truncation
- Non-deterministic sampling; temp 0 ≠ identical outputs guaranteed
- Models hallucinate → ground with context, tools, citations, validation
- Knowledge has a training cutoff → use tools/search/RAG for fresh data

## Tiers (check docs for current IDs/pricing)
| Tier | Use |
|---|---|
| Haiku | fastest/cheapest: classification, routing, extraction, high volume, sub-agents |
| Sonnet | balanced default: most apps, coding, agents |
| Opus | hardest reasoning, complex multi-step, highest quality |
| Mythos/Fable-class | top tier — ✅ they exist in the docs (Fable 5.x, Mythos 5.x); just know they exist |
✅ Verified IDs: `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`. 1M-token window, max output 128K. Prices per M tokens (input/output): Haiku from $0.10/$0.50 · Sonnet $2/$10 · Opus $4/$20 (⚠️ they change; check the pricing page).
**Decision rule:** meet quality bar with the *cheapest/fastest* tier; measure with evals, not vibes. Route easy→small model, hard→large (router pattern).

## Extended thinking
- `thinking: {type: "enabled", budget_tokens: N}`; N ≥ 1024 and < `max_tokens` (classic rule; likely on the exam)
- ✅ Verified in docs (Nov 2026): on **4.7 and later models (incl. Opus/Sonnet/Haiku 5.5)** `type: "enabled"` + `budget_tokens` is **rejected with a 400**. There you use **adaptive thinking**: `thinking: {"type": "adaptive"}` + `output_config: {"effort": "low|medium|high|xhigh|max"}`. There is no token budget; `max_tokens` is still the hard cap. Manual (`budget_tokens`) still works on Sonnet/Opus 4.5 and 4.6 (deprecated in 4.6).
- Use for complex reasoning/math/planning; costs tokens & latency; thinking tokens billed as output
- With tool use, pass thinking blocks back unmodified in the loop
- Not for simple tasks

## Cost & token management (levers, in order)
1. Right-size model
2. **Prompt caching** — `cache_control: {"type":"ephemeral"}` on stable prefix (tools → system → messages order). Reads ≈ 0.1× input price; writes ≈ 1.25× (5-min TTL) or 2× (1-hr TTL). ✅ Verified: 1.25×/2× are correct; reads are 0.1× on most models, but **vary by model** (e.g. ≈0.05× on Opus 5.5 and Sonnet 5.5). For the exam: "a read ≈ 10% of input (or less)". Min cacheable length applies. Any change in prefix = cache miss. Put static content first, dynamic last.
3. **Batch API** ~50% off for async work
4. Trim prompts (concise system, fewer examples, summarize history, retrieve instead of stuff)
5. Set sensible `max_tokens`; ask for concise output
6. Cache results app-side for repeated identical queries
7. Monitor `usage` per request

## Latency levers
Smaller model · streaming (time-to-first-token) · shorter output · caching · parallel independent calls.

---
# 📘 Explained simply, with examples

## The core idea
Choosing a model is like choosing **transport**: a bicycle (Haiku) for a quick errand nearby, a car (Sonnet) for everyday use, a truck (Opus) when the load is really heavy. Taking a truck to the store is expensive; moving house on a bike is impossible. **Rule:** the cheapest/fastest one that meets your quality bar, measured with evals.

## Diagram: which model do I use?
```mermaid
flowchart TD
    Q[New task] --> T{Simple, high volume?\nclassify, extract, route}
    T -- Yes --> H[Haiku]
    T -- No --> S{Does Sonnet pass your evals?}
    S -- Yes --> SO[Sonnet]
    S -- No --> O{Very complex reasoning?}
    O -- Yes --> OP[Opus and/or extended thinking]
    O -- No --> P[Improve prompt/context and re-evaluate]
```

## Diagram: cost levers (in order)
```mermaid
flowchart LR
    A[1. Model size] --> B[2. Prompt caching]
    B --> C[3. Batch API]
    C --> D[4. Trim tokens]
    D --> E[5. Sensible max_tokens]
    E --> F[6. Result caching in your app]
```

## Diagram: how prompt caching works
```mermaid
flowchart LR
    subgraph Stable prefix - cacheable
    T[tools] --> SY[system] --> DOC[large document]
    end
    DOC --> Q[User question - always changes]
```
- 1st call: you **write** the cache (≈1.25× price with 5-min TTL; ≈2× with 1-h TTL).
- Following calls: you **read** the cache (≈0.1× price) → big savings.
- If you change *anything* in the prefix (even a date inside the system) → **miss**.

## Code example: caching
```python
resp = client.messages.create(
    model="claude-sonnet-5-5", max_tokens=500,
    system=[
      {"type": "text", "text": "You are a company policy analyst."},
      {"type": "text", "text": MANUAL_20K_TOKENS,
       "cache_control": {"type": "ephemeral"}},      # marks the end of the stable prefix
    ],
    messages=[{"role": "user", "content": question}],  # the dynamic part, at the end
)
print(resp.usage)   # cache_creation_input_tokens vs cache_read_input_tokens
```

## Example: extended thinking
```python
resp = client.messages.create(
    model="claude-opus-5-5", max_tokens=8000,
    thinking={"type": "adaptive"},               # ✅ 4.7+/5.x models: no budget_tokens
    output_config={"effort": "high"},            # low | medium | high | xhigh | max
    messages=[{"role": "user", "content": "Plan the migration of 3 databases with zero downtime..."}],
)
# Older models (Sonnet/Opus 4.5, 4.6): thinking={"type":"enabled","budget_tokens":4000}  # ≥1024 and < max_tokens
```
> Thinking tokens are billed as **output** and count toward `max_tokens`.
When **yes**: math, planning, complex code. When **no**: FAQs, classification, simple extraction (you pay latency and output tokens for nothing).

## Example: simple router
```python
category = classify_with_haiku(query)       # cheap and fast
model = "claude-haiku-5-5" if category == "easy" else "claude-sonnet-5-5"
```

## 🌍 Real-world situations
| Situation | Decision |
|---|---|
| Moderating 10 M comments/day | Haiku (+ Batch if not real time) |
| Code assistant in the IDE, daily use | Sonnet |
| Contract review with multi-step reasoning that fails on Sonnet | Opus / extended thinking, validated with evals |
| Chatbot where the 15k-token system prompt repeats | Prompt caching |
| 30% trivial queries and 70% complex | Router: Haiku/Sonnet by difficulty |
| Outdated answers about news | Search tool / RAG (the model doesn't "update" itself) |

## ⚠️ Traps
- "Always use the biggest model to be safe" → ❌ overspending; measure.
- "temperature 0 = identical responses / zero hallucination" → ❌.
- `budget_tokens` < 1024 or ≥ `max_tokens` → ❌ error.
- Putting the time/session ID at the *start* of the system → ❌ breaks the cache.
- Saving money by dropping evals → ❌ you lose the way to decide.
- Thinking tokens are billed as **output**.

## ✅ Self-check
1. Order of cost levers.
2. How much does reading from the cache cost compared to normal input?
3. What happens if I change a comma in the cached prefix?
4. When is extended thinking NOT worth it?
→ [[11 Practice Exam]] (questions 19–27).
