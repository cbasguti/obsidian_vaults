---
tags: [ccdv-f, domain6]
---
# 05 Prompt & Context Engineering (11.0%)
Back: [[00 Home]]

## Prompting techniques
- Be **clear & direct**; give context, purpose, audience, success criteria
- **XML tags** to separate instructions / documents / examples / input
- **Multishot**: 3–5 diverse, relevant examples (in `<example>` tags)
- **Role** via `system` prompt
- **Chain of thought** / extended thinking for reasoning; ask to think before answering
- **Prefill** assistant to force format; stop sequences to cut
- **Long docs first, question last** (long-context); ask to quote relevant parts first
- Say what *to do* (not only what not to)
- Chain complex tasks into smaller prompts
- Iterate with evals; version prompts like code

## Context management
- Context is finite & degrades (**context rot/drift**): more irrelevant tokens → worse focus
- Strategies: **trim**, **summarize/compact** old turns, **sliding window**, **retrieve (RAG)** only what's needed, **external memory** (files/DB), **sub-agents** for isolation, **tool-result clearing**
- Keep stable instructions at start (cache-friendly); put critical constraints where they won't be buried; restate in long convos
- Ground answers in provided docs; allow "I don't know"; request citations/quotes to cut hallucination

## Output handling
- Never trust blindly: **parse + validate** (schema) + sanitize before using downstream (SQL, shell, HTML!)
- Force structure via tool + `tool_choice` or prefill
- On invalid → retry with error message; cap retries
- Check `stop_reason` for truncation
- Treat as untrusted when rendering (XSS) or executing

---
# 📘 Explained simply, with examples

## The core idea
Think of Claude as **a brilliant colleague who just joined and knows nothing about your context**. A good prompt gives them: role, context, task, criteria, format and examples. The context is their **desk**: if you fill it with irrelevant papers, they work worse (*context rot*).

## Diagram: anatomy of a good prompt
```mermaid
flowchart TD
    P[Prompt] --> R[Role - system]
    P --> CT[Context and goal]
    P --> D[Documents in XML tags]
    P --> EJ[3-5 diverse examples]
    P --> T[Concrete task at the end]
    P --> F[Output format]
```

## Diagram: strategies against context rot
```mermaid
flowchart LR
    M[Full context] --> A[Trim]
    M --> B[Summarize/compact old turns]
    M --> C[Retrieval: bring only what's relevant]
    M --> D[External memory: files/DB]
    M --> E[Subagents with isolated context]
```

## Example: bad vs good prompt
```text
❌ "Summarize this contract."

✅ system: "You are a corporate lawyer. Answer in plain English for a non-lawyer manager."
user:
<contract>
...text...
</contract>
<task>
List the 5 biggest risks for the buyer. For each one: clause, why it is a risk
and severity (high/medium/low). Quote the clause verbatim in quotation marks.
If there is not enough information, write "Not stated".
</task>
<format>Markdown table with columns: Clause | Risk | Severity</format>
```

## Example: few-shot
```text
<example>
Input: "It arrived broken and nobody answers"
Output: {"sentiment":"negative","topic":"shipping","urgency":4}
</example>
<example>
Input: "Do you have size M in blue?"
Output: {"sentiment":"neutral","topic":"product","urgency":1}
</example>
```

## Example: prefill
```python
messages=[
  {"role": "user", "content": "Give me the customer data in JSON."},
  {"role": "assistant", "content": "{"}      # Claude continues from here, no preamble
]
```

## 🌍 Real-world situations
| Situation | Solution |
|---|---|
| 200-message chatbot that becomes sluggish | Summarize/compact old turns |
| Knowledge base of 5,000 documents | RAG: retrieve relevant chunks, don't paste everything |
| Inconsistent output formatting | Few-shot examples + explicit format (or tool with schema) |
| Made-up answer about a policy | Ask for verbatim quotes and allow "I don't know" |
| Pipeline that generates SQL from the output | Validate and parameterize; never execute blindly |

## ⚠️ Traps
- Saying only "don't do X" without saying what to do.
- Pasting *all* the documents "just in case".
- Question at the start and document at the end in long contexts (better: docs first, question last).
- Using the model's output directly in SQL/shell/HTML.
- Prompts without versioning or evaluation.

## ✅ Self-check
1. Why XML tags? 2. How many examples and how? 3. What is context rot and 3 remedies? 4. When to prefill?
→ [[11 Practice Exam]] (questions 36–41).
