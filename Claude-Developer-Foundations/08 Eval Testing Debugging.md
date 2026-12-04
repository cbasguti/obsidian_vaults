---
tags: [ccdv-f, domain4]
---
# 08 Eval, Testing, Debugging (2.6%)
Back: [[00 Home]]

- **Evals**: representative + edge-case test set with expected outputs; run on every prompt/model change (regression)
- Graders: **code-based** (exact/regex/schema – cheapest, best) → **LLM-as-judge** (rubric, specific, ideally different/stronger model, validate vs human) → human
- Test for non-determinism: run multiple samples; measure rates
- Unit-test tools & parsers; mock API in CI; integration tests w/ real calls on small set
- **Debug checklist**: log full request/response + `request-id` · check `stop_reason` · check `usage` · inspect tool_use inputs/tool_result pairing · reproduce w/ temp 0 · bisect prompt changes · look for context overflow/drift
- Common bugs: truncated output (`max_tokens`) · malformed JSON · tool_result missing/misordered · history not resent · infinite agent loop · cache miss from changing prefix · stale system prompt
- Recovery: retry transient errors w/ backoff; validate+retry malformed output; fallback model; graceful degradation; circuit breaker; max-iteration caps
- Observability: trace each step (prompt, tool calls, latency, tokens, cost)

---
# 📘 Explained simply, with examples

## The core idea
Without **evals** you are changing prompts "by eye". An eval is an **automated exam** for your app: representative cases + expected answer + a grader. You run it every time you change the prompt or model to detect regressions.

## Diagram: evaluation loop
```mermaid
flowchart LR
    DS[Dataset: typical cases + edges] --> RUN[Run app/prompt]
    RUN --> G{Grader}
    G --> CB[Code: exact/regex/schema]
    G --> LJ[LLM judge with rubric]
    G --> HU[Human]
    CB --> M[Metrics]
    LJ --> M
    HU --> M
    M --> IT[Iterate prompt/model] --> RUN
```
Grader order of preference: **code → LLM judge (validated with humans) → human**.

## Diagram: debugging checklist
```mermaid
flowchart TD
    BUG[Weird output] --> L[1. Review full request + request-id]
    L --> SR[2. stop_reason: max_tokens?]
    SR --> U[3. usage: context full?]
    U --> T[4. tool_use/tool_result paired and in order]
    T --> H[5. Did you resend the history?]
    H --> P[6. Bisect prompt changes]
```

## Example: minimal eval
```python
cases = [("I was charged twice", "billing"), ("The app won't open", "technical")]
hits = sum(classify(text) == expected for text, expected in cases)
print(f"Accuracy: {hits/len(cases):.0%}")     # code grader: cheap and reliable
```
Rubric for LLM judge: *"Score 1-5 the accuracy relative to the reference. 5 = all facts correct and nothing made up."* and **validate it against human labels**.

## 🌍 Real-world situations
| Situation | Action |
|---|---|
| You switch from Sonnet to Haiku to save money | Run the eval before and after; compare quality vs cost |
| JSON outputs sometimes invalid | Measure failure rate, validate and retry with the error |
| "Intermittent" bug | Multiple samples; measure rates (there is non-determinism) |
| Truncated responses | Check `stop_reason == max_tokens` |
| Agent that goes in circles | Per-step traces + iteration cap |

## ⚠️ Traps
- Evaluating with 1–2 examples "that look fine".
- LLM judge without a rubric or human validation.
- Testing only happy paths (edge cases missing).
- Not logging prompts/tokens/latency/cost.

## ✅ Self-check
1. Why start with code graders? 2. How do you trust an LLM judge? 3. Five common causes of bugs.
→ [[11 Practice Exam]] (question 53).
