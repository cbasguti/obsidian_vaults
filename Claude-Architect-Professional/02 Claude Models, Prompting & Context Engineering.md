---
tags: [ccar-p, domain2]
---
# 02 Claude Models, Prompting & Context Engineering (13%)
Back: [[00 Home]] · Prev: [[01 Solution Design & Architecture]] · Next: [[03 Integration]] · Artifacts: [[08 Artifact Review Playbook]] · Traps: [[09 Anti-Patterns & Distractors]] · Bridge: [[16 Foundations vs Professional]]

**What this domain tests:** whether you can pick the model tier, prompt technique and context strategy that meet **all** stated constraints at the lowest token cost, and read a prompt, a token breakdown or a cache-hit chart to see what's wrong. Six skills, about 8 scored items:
- **2.1 Model Tier Selection**: the tier that satisfies every binding latency, cost and quality constraint; why each rejected tier fails.
- **2.2 System Prompt Diagnosis and Revision**: find the underspecification; constrain scope, format and behavior without over-constraining.
- **2.3 Prompting Technique Selection**: zero-shot, few-shot, prompted reasoning vs native thinking, structured output, matched to the failure.
- **2.4 Context Composition and Token Economics**: where tokens go per call × call volume, and what can be cut without losing task-relevant information.
- **2.5 Cache Breakpoints and Reusable Packaging**: stable before dynamic; breakpoints and Skills/modules that maximize reuse for the call pattern.
- **2.6 Reasoning Effort and Context Lifecycle**: effort allocation + context editing vs memory tool vs compaction for long-running agents.

> [!info] Foundations refresher (assumed)
> Explicit criteria over vague instructions; few-shot for consistency; structured output via tool use / JSON Schema; validation-retry loops; Batch API for latency-tolerant work; prompt caching basics; "lost in the middle" and case-fact blocks. See CCAR-F vault, *04 Prompt Engineering & Structured Output* and *05 Context Management & Reliability*.

---

## 2.1 Model Tier Selection
> Guide: *select the tier that satisfies all binding latency, cost and quality constraints for a workload profile, and explain why each rejected alternative fails.*

### The tiers (qualitative)
| Tier | Strength | Cost / latency | Typical fit |
|---|---|---|---|
| **Opus** (top) | Hardest reasoning, long-horizon agentic work, complex code, ambiguous synthesis | Highest | Orchestrators, deep analysis, low-volume high-value decisions |
| **Sonnet** (mid) | Strong general and agentic capability at moderate cost | Medium | Default for most production agents and coding |
| **Haiku** (small) | Fast and cheap, good at well-specified tasks | Lowest | High-volume classification, extraction, routing, real-time UX, subagent workers |

> ⚠️ **Product note:** exact model versions, prices, context windows and which tier supports which feature change with each release; reason from **relative** cost/latency/capability and from **your eval results**, not memorized numbers. Effort and thinking settings can move a tier's quality/latency point, so "change the effort" is sometimes the alternative to "change the tier".

### Method: satisfy every constraint, then minimize
1. List the **binding constraints** with numbers: p95 latency (or TTFT), cost per call or per month at the stated volume, **quality floor** measured on your eval set.
2. **Eliminate** each tier that fails any one. Write down *which* constraint it fails (the exam asks for this).
3. Among survivors choose the **cheapest/fastest**; if none survives, change the **architecture** (cascade/routing, caching, batch, smaller output) rather than violating a constraint.

### Routing and cascades
- **Router**: a small model (or rules) classifies difficulty; easy → Haiku, hard → Sonnet/Opus. Works when difficulty is predictable from the input.
- **Cascade**: try the small tier, escalate on a **deterministic** signal (schema validation fails, retrieval empty, a verifier rejects). Not on the model's self-reported confidence.
- **Split roles**: top tier for the orchestrator/planner, small tier for many workers.

### Worked mini-example
Ticket triage: 2M tickets/month, p95 ≤ 1.5 s, quality floor 95% routing accuracy, budget fixed. Eval: Haiku 96.1% at p95 0.8 s; Sonnet 97.4% at p95 2.3 s; Opus 97.9% at p95 4+ s.
- Opus ❌ latency and budget. Sonnet ❌ latency (2.3 s > 1.5 s) even though more accurate. **Haiku ✅** meets all three. Extra accuracy above the floor is not a constraint.

🎯 Exam signal: "which tier?" → the **cheapest tier that passes every stated constraint on evals**; justify each rejection by the constraint it violates. "Best quality" is not a requirement unless the stem makes it one.

---

## 2.2 System Prompt Diagnosis and Revision
> Guide: *diagnose the underspecification in a system prompt that causes degraded or inconsistent output, and pick the revision that constrains scope, format and behavior without over-constraining legitimate variation.*

### Underspecification → symptom map
| Missing in the prompt | Symptom in outputs | Revision |
|---|---|---|
| **Audience/role & purpose** | Tone and depth swing between outputs | State who reads it and why (one or two sentences of context) |
| **Scope** (in/out of bounds) | Answers off-topic requests, gives advice it shouldn't, or refuses legitimate ones | Explicit in-scope list + what to do when out of scope |
| **Format** | Length, structure, field names vary; downstream parser breaks | Specify structure (or use structured output, 2.3) and length range |
| **Edge-case behavior** | Inconsistent handling of missing data, conflicts, unknowns | "If X is missing, say so and ask for Y"; "if sources conflict, show both" |
| **Decision criteria** | Same input graded differently run to run | Concrete criteria with examples of borderline cases |
| **Priority between instructions** | Conflicting rules applied randomly | State precedence ("accuracy over brevity") |

### Over-constraint → symptom map
| Over-constraint | Symptom | Better |
|---|---|---|
| Rigid template for all cases | Forced, unnatural answers; info that doesn't fit gets dropped | Required elements + freedom in how they're expressed |
| ALL-CAPS "NEVER/ALWAYS" on soft preferences | Over-application (refuses legitimate edge cases) | Calm instruction + the **reason** behind it |
| Exhaustive keyword rules | Brittle routing, misses paraphrases | Describe intent and criteria |
| Single few-shot example | Copies its wording/length | Several diverse examples (2.3) |

- The right revision **adds the missing constraint and its reason**, and leaves room for legitimate variation (different customer situations, lengths that fit the content).
- Hard rules that must always hold (no refunds above a limit, never email outside the domain) belong in **code**, not in a stronger prompt.

### Worked mini-example
Prompt: *"You are a helpful assistant for Acme. Answer customer questions."* Outputs: some answers quote prices from memory, some refuse warranty questions, lengths vary from one line to a page.
- Diagnosis: **scope** (what Acme topics; use only the provided catalog for prices), **edge-case behavior** (what to do when the catalog lacks the answer), **format** (length range).
- Revision: *"You answer questions about Acme products, orders and warranties for retail customers. Use only the catalog and policy documents provided for prices and terms; if they don't contain the answer, say so and offer a handoff. Answer in 2–6 sentences unless the customer asks for detail."*
- Rejected: a 40-rule list with a mandatory 5-section template (over-constrains), "Be accurate!" (no new information), switching to a bigger model (doesn't fix missing scope).

🎯 Exam signal: "inconsistent / off-scope / wrong format" → find **which dimension is unspecified** and add it with its reason; reject revisions that are rigid templates, shouting, or model swaps. Read prompts as artifacts (see [[08 Artifact Review Playbook]]).

---

## 2.3 Prompting Technique Selection
> Guide: *apply the technique (zero-shot, few-shot, prompted reasoning versus native thinking, structured output) that fixes an observed failure pattern for a task of stated complexity, without unnecessary token cost.*

### Failure pattern → technique
| Observed failure | Technique | Why not the others |
|---|---|---|
| Simple, well-specified task already works | **Zero-shot** | Examples or thinking only add tokens |
| Output style/format/labeling inconsistent; ambiguous boundary cases | **Few-shot** (3–5 diverse examples incl. borderline) | Thinking doesn't teach a house style |
| Multi-step reasoning errors (math, multi-constraint planning, multi-hop) | **Native (extended/adaptive) thinking** on capable models | Few-shot shows answers, not reasoning |
| Need the reasoning **visible, parseable or auditable** in the output, or the model/surface lacks native thinking | **Prompted reasoning** (ask for reasoning in tags before the answer) | Native thinking may be summarized/hidden and isn't part of the answer |
| Parser failures, missing fields, invalid JSON | **Structured output** (JSON Schema via structured outputs or strict tool use) | Few-shot lowers but doesn't eliminate schema errors |
| Schema-valid but semantically wrong values | Validation + targeted retry, better criteria, few-shot on hard cases | Structured output guarantees **shape, not truth** |

### Prompted reasoning vs native thinking
| | Prompted reasoning ("think step by step in `<reasoning>` tags") | Native thinking (extended / adaptive thinking) |
|---|---|---|
| Where it lives | In the normal output text | Separate thinking content blocks |
| Control | Prompt wording | API parameters (thinking budget or adaptive mode; effort) |
| Cost | Output tokens you see | Thinking tokens billed as output (may be summarized in the response) |
| Strength | Visible, inspectable, works on any model | Usually stronger on complex reasoning; can interleave with tool calls |
| Constraints | Must strip reasoning before showing users; parse carefully | Some parameter restrictions (e.g. forced tool choice, sampling settings); preserve thinking blocks in multi-turn tool use |

> ⚠️ **Product note:** newer models favor **adaptive thinking** plus an **effort** setting over fixed thinking budgets, and returned thinking may be summarized. Check current parameter names, which `tool_choice` modes are compatible with thinking, and per-surface support.

### Token cost discipline
- Don't turn on thinking for classification/extraction that passes evals without it: it adds latency and output tokens for no measured gain.
- Few-shot examples are **stable prefix** content: cache them (2.5) or move rarely needed examples into a Skill.
- Prefer **structured output** over "retry until JSON parses" loops: fewer calls.

### Worked mini-example
A contract-clause extractor returns valid JSON 99.9% of the time (structured outputs on), but misclassifies "termination for convenience" vs "termination for cause" in ~8% of cases, mostly in long clauses with nested exceptions. → The shape is fine, so structured output isn't the lever. Inconsistent labels on a boundary concept → **few-shot with borderline examples** first; if errors come from multi-step reading of nested exceptions, add **native thinking** for that field only (or a second pass), and measure the delta against the token cost.

🎯 Exam signal: "inconsistent format/labels" → **few-shot**; "invalid JSON/missing fields" → **structured output**; "reasoning errors on complex multi-step" → **native thinking**; "need auditable reasoning in the output / no native thinking available" → **prompted reasoning**; "works already" → **zero-shot, don't pay for more**.

---

## 2.4 Context Composition and Token Economics
> Guide: *analyze context composition and caching against a token budget and call volume to find where consumption can be cut without losing task-relevant information.*

### Inventory the context of one call
| Component | Stable? | Typical waste | Lever |
|---|---|---|---|
| Tool definitions | Stable | 40 tools sent, 4 used | Scope per agent, tool search / deferred loading ([[03 Integration]] 3.1, 3.7) |
| System prompt + policies | Stable | Whole policy manual every call | Cache it; move rarely used sections into a Skill/reference file |
| Few-shot examples | Stable | 20 examples where 4 work | Prune to the minimum that holds eval accuracy; cache |
| Retrieved documents | Dynamic | top-k = 20 full documents | Rerank, fewer/smaller chunks, dedupe |
| Conversation history | Growing | Full transcript every turn | Context editing, compaction, summaries (2.6) |
| Tool results | Dynamic | Raw JSON/HTML dumps | Return only needed fields; summarize in the tool; programmatic tool calling |
| Output | Dynamic | Verbose prose, long thinking | Length guidance, structured output, lower effort where acceptable |

### The arithmetic the exam expects
`tokens per call × calls per period` per component, then ask: which component is largest **and** cuttable without losing what the task needs?
- **Stable and large** → cache (cost drops on reads, latency drops too).
- **Dynamic and large** → reduce at the source (retrieval depth, tool output shape, history policy).
- **Small** → ignore; the exam rewards attacking the dominant term.

### Worked mini-example
Agent, 300k calls/day. Per call: tools 9k (stable), system 6k (stable), history avg 14k (growing), retrieved docs 10k (dynamic), output 1k. Cache hit rate ≈ 0% because a timestamp is at the top of the system prompt.
- Largest stable chunk (15k) is **uncached** → move the timestamp to the end, add a breakpoint after system → most of 15k becomes cache reads.
- History 14k: clear old tool results / compact → cut by more than half without losing current-task facts (persist key facts first).
- Docs 10k: rerank and keep the top 4 chunks if recall@4 holds on evals.
- Don't cut: the policy text the task relies on, or the few-shot examples that hold accuracy (verify with evals after every cut).

> ⚠️ **Product note:** cache reads are billed at a small fraction of base input price and cache writes at a premium (higher for the longer TTL); on current models cached reads also typically don't count toward input-token rate limits. Check current multipliers and rate-limit rules per model and surface.

🎯 Exam signal: "token budget exceeded at volume V" → compute per component, attack the **largest cuttable term**; "cache hit rate near zero" → **something dynamic sits before the breakpoint**. Read the telemetry as in [[04 Evaluation, Testing & Optimization]] 4.6.

---

## 2.5 Cache Breakpoints and Reusable Packaging
> Guide: *place cache breakpoints and use modular or Skill-based packaging on a repeated prompt sequence so stable content precedes dynamic content and reuse is maximized for the call pattern.*

### Rules of the prefix cache
- The cache matches an **exact prefix**. Render order is **`tools` → `system` → `messages`**. A change anywhere invalidates the cache for everything after it.
- Place `cache_control` breakpoints **at the end of each stable segment**; there's a small maximum number of breakpoints per request (4) and a **model-dependent minimum length** below which nothing is cached.
- **TTL**: a short default (5 minutes, refreshed on each hit) and a longer 1-hour option at a higher write cost. Choose by the **gap between calls** that reuse the prefix.
- Verify with `usage.cache_creation_input_tokens` vs `cache_read_input_tokens`.

### Ordering: most stable → least stable
```text
[tools: stable catalog]                       ← breakpoint 1 (changes per release)
[system: role, policies, few-shot]            ← breakpoint 2 (changes per prompt version)
[shared tenant/document context]              ← breakpoint 3 (changes per tenant or document)
[conversation history ...]                    ← breakpoint 4 (moves forward each turn)
[current user turn, timestamp, per-request data]   (never cached)
```
- Cache killers: timestamps/request IDs/user names in the system prompt, non-deterministic tool ordering, JSON with unstable key order, per-request tool lists, editing the system prompt mid-session, switching model (caches are per model).

### Matching the call pattern
| Call pattern | Strategy |
|---|---|
| Many turns in a chat session, seconds apart | Breakpoint on system + moving breakpoint on the last turn; 5-min TTL |
| Same large document queried by many users over an hour | Document block cached after system; 1-hour TTL if gaps exceed 5 min |
| Bursty batch job with a shared prefix | Warm the cache with one request, then fan out; combine with Batch for offline work |
| Per-tenant instructions on a shared base | Base (tools + system) cached first, tenant block next, so the base is shared across tenants |
| Long policy manual, small part needed per call | Don't cache it all: **package as a Skill** or reference files loaded on demand |

### Modular and Skill-based packaging
- **Modular prompts**: compose the prompt from versioned blocks (base, policy, tenant, task) in a fixed order so stable blocks stay byte-identical across calls.
- **Skills**: package a procedure (instructions + scripts + resources). Only the **name and description** sit in context permanently; the body and files load when relevant. That keeps the always-on prefix small and stable, and lets many agents reuse one reviewed package.
- Trade-off: on-demand loading appends content later in the conversation (good for the cache), but costs an extra step when the Skill is needed.

### Worked mini-example
A legal-review assistant: tool catalog (8k), system + style guide (5k), the contract under review (40k, reused for ~30 questions over 2 hours), then the question. Before: `Today is {date}. Reviewing for {user}` at the top of system; no breakpoints. After: date/user moved to the user turn; breakpoints after tools, after system, after the contract; **1-hour TTL** on the contract block because questions arrive minutes to tens of minutes apart. The jurisdiction-specific clause library (60k, rarely needed) becomes a **Skill** instead of being prepended.

🎯 Exam signal: "low cache hit rate" → **dynamic content before the breakpoint** or **unstable ordering**; "prefix reused across gaps > 5 minutes" → **longer TTL**; "huge reference only occasionally needed" → **Skill / on-demand file**, not a bigger cached prefix.

---

## 2.6 Reasoning Effort and Context Lifecycle
> Guide: *allocate reasoning effort and choose a context lifecycle strategy (context editing, memory tool, compaction) that keeps a long-running agent performing across the stated session length, within latency and accuracy requirements.*

### Allocating effort
- **Effort** (and thinking) trades latency/tokens for quality. Allocate per step, not per agent:
  - **High** on planning, decomposition, root-cause reasoning, final synthesis, irreversible decisions.
  - **Low/medium** on routine tool calls, formatting, simple lookups, high-volume worker steps.
- A strict latency requirement on interactive turns → lower effort there, and push heavy reasoning into asynchronous or background steps.
- Measure: accuracy vs effort on your eval set; pick the lowest effort that holds the floor.

> ⚠️ **Product note:** effort levels, defaults and adaptive-thinking behavior differ by model generation and surface, and defaults can change on migration (re-baseline in [[04 Evaluation, Testing & Optimization]] 4.7).

### The three context-lifecycle strategies
| Strategy | What it does | Keeps | Loses | Best for |
|---|---|---|---|---|
| **Context editing** | Automatically clears stale content (old tool results, old thinking blocks) from the context once thresholds are crossed, keeping recent items | Conversation flow and recent results | Detail of cleared results (unless saved elsewhere) | Tool-heavy agents whose old results are no longer needed (searches, file reads) |
| **Memory tool** | Gives the agent a persistent store (file-like directory) it reads/writes across turns, resets and **sessions**; storage is implemented client-side | Facts the agent chose to save: progress notes, decisions, learned preferences | Anything not written down | Multi-session or multi-day tasks; work that must survive context resets |
| **Compaction** | Summarizes earlier conversation into a compact block when nearing the limit, then continues | Continuity of one long session at lower token count | Fine detail and exact wording (lossy) | Very long single sessions where the thread of reasoning matters |

```mermaid
flowchart LR
  A[Long-running agent] --> B{Main growth source?}
  B -- old tool results --> C[Context editing]
  B -- long dialogue/reasoning thread --> D[Compaction]
  A --> E{Must survive session end or reset?}
  E -- yes --> F[Memory tool: write key facts first]
```

- They **combine**: write critical facts to memory → clear stale tool results → compact what remains. Save before you clear.
- A bigger context window only postpones the problem and raises cost and latency per turn; long contexts also degrade recall of mid-context details.
- Subagents with isolated context are a fourth lever: send large reading tasks out, bring back summaries.

> ⚠️ **Product note:** context editing and compaction have dated type names and may be beta on some surfaces; the memory tool is client-side (you implement storage, scope it per user/tenant, and treat its contents as untrusted on read). Check current names and availability.

### Worked mini-example
An SRE agent runs 6-hour incident investigations: hundreds of log searches, each returning large results; latency per step should stay under ~10 s; accuracy depends on remembering hypotheses ruled out; investigations sometimes resume next day.
- Old log-search results dominate → **context editing** (clear stale tool results).
- Hypotheses and ruled-out causes must persist across the next-day resume → **memory tool** (agent writes a running investigation log).
- If the dialogue itself grows long → **compaction** as the backstop.
- **Effort**: high for hypothesis generation and the final RCA, low for "run this query" steps, keeping per-step latency in bounds.
- Rejected: "switch to the largest context window" (cost, latency, still fails at hour 6, nothing survives the reset); "compaction only" (lossy, nothing persists across sessions).

🎯 Exam signal: "old tool results bloat context" → **context editing**; "must remember across sessions / after reset" → **memory tool**; "single very long session nearing the limit" → **compaction**; "latency requirement per step" → **lower effort on routine steps, high effort only where it pays**.

---

## Common distractors
| Distractor | Why it's wrong | Better answer |
|---|---|---|
| Top tier "for best quality" when a smaller tier passes | Violates cost/latency; quality above floor isn't required | Cheapest tier passing all constraints |
| Escalate when the model says it's unsure | Self-reported confidence isn't reliable | Deterministic escalation signal |
| Rewrite the prompt in capitals / add 40 rules | Over-constrains, brittle | Add the missing dimension + reason |
| Extended thinking for everything | Token and latency cost without measured gain | Thinking only where reasoning errors occur |
| Structured output to fix wrong values | Guarantees shape, not correctness | Criteria, few-shot, validation |
| Timestamp at the top of the system prompt | Kills the cache | Dynamic content after the last breakpoint |
| Cache everything, including a huge rarely used manual | Write cost, still large context | Skill / on-demand reference |
| Bigger context window for a long-running agent | Postpones, costs more, degrades recall | Editing + memory + compaction |

More in [[09 Anti-Patterns & Distractors]]; CCAR-F → CCAR-P shift in [[16 Foundations vs Professional]].

## ✅ Self-check
1. A workload has p95 ≤ 1 s and a quality floor; the mid tier is more accurate but at 1.6 s. Which do you choose and how do you justify rejecting the others?
2. Name four dimensions a system prompt can underspecify and one sign of over-constraint.
3. When is prompted reasoning preferable to native thinking, and vice versa?
4. A cache hit rate dropped to zero after a "small change". List three likely causes.
5. For a 30-question review session on one 40k-token document with gaps of 10–20 minutes, where do breakpoints go and which TTL?
6. Context editing vs memory tool vs compaction: one workload each.
→ Practice in [[12 Practice Exam]] · answers in [[13 Exam Answers]].
