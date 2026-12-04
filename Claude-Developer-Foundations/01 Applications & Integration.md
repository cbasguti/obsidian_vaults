---
tags: [ccdv-f, domain2]
---
# 01 Applications & Integration (33.1%)
Back: [[00 Home]]

## Messages API essentials
- `POST /v1/messages` · headers: `x-api-key`, `anthropic-version`, `content-type`
- Required: `model`, `max_tokens`, `messages`
- `system` is a **top-level param** (not a message role)
- `messages` alternate `user`/`assistant`; **API is stateless** → you resend full history every call
- Content = string or list of blocks: `text`, `image`, `document`, `tool_use`, `tool_result`, `thinking`
- Response: `content[]`, `stop_reason`, `usage` (input/output/cache tokens), `id`
- **stop_reason**: `end_turn` · `max_tokens` (truncated!) · `stop_sequence` · `tool_use` (run tool, reply) · `pause_turn` (resume server tool turn) · `refusal`
- Prefill: end `messages` with partial `assistant` turn to steer format (e.g. `{`)
- Sampling: `temperature` (0 = more deterministic, **not guaranteed**), `top_p`, `top_k`. Tune temp OR top_p, not both.

## Access patterns
| Need | Use |
|---|---|
| Interactive UX / long outputs | **Streaming** (SSE) |
| Offline bulk, not time-sensitive | **Message Batches** (~50% cheaper, up to 24h — most finish in <1 h —, max. 100,000 requests or 256 MB per batch, `custom_id`, JSONL results) ✅ verified |
| Repeated big prefix | **Prompt caching** |
| Reuse docs/images across calls | **Files API** |
| Size a prompt before sending | **Token counting** endpoint |

Streaming events: `message_start` → `content_block_start` → `content_block_delta` (`text_delta` / `input_json_delta` / `thinking_delta`) → `content_block_stop` → `message_delta` (stop_reason, usage) → `message_stop`. Tool input arrives as partial JSON — accumulate, parse at block stop.

## Errors & reliability
| Code | Meaning | Retry? |
|---|---|---|
| 400 | invalid request | No – fix |
| 401 | bad API key | No |
| 403 | permission | No |
| 404 | not found | No |
| 413 | too large | No – shrink |
| 429 | rate limit | **Yes** – honor `retry-after`, backoff+jitter (✅ note: a 429 from a *monthly spend cap* has no `retry-after` and isn't fixed by waiting) |
| 500 | server error | Yes |
| 529 | overloaded | Yes |
- Official SDKs auto-retry (default 2) with backoff; configurable timeout/max_retries.
- Log the `request-id` response header for support/debugging.
- Streaming: errors can arrive mid-stream; handle partial output.
- Check `stop_reason == max_tokens` → raise limit / continue.

## Software engineering foundations
- REST/JSON, HTTP status semantics, async/concurrency, **idempotency** for retried writes
- Config via env vars/secret manager; **never hardcode or ship keys to client/browser** → proxy via backend
- Rate-limit handling: queue, backoff, concurrency caps
- Git, tests, CI, structured logging, tracing, observability (tokens, latency, cost per request)
- Schema design: JSON Schema for tool inputs & structured outputs

## Application design checklist
1. Requirements (latency, cost, accuracy, safety, volume)
2. Choose pattern: single call → chain/workflow → agent (escalate only if needed)
3. Session/state: store history server-side; truncate/summarize old turns
4. Stream for UX; batch for offline
5. Validate outputs; fallback + retry
6. Secrets, PII, injection defenses
7. Monitor cost/latency/errors; eval set in CI

## Structured output
Best practice: define a **tool with JSON schema** + `tool_choice` forcing it → parse `tool_use.input` → validate (pydantic/zod) → on failure, retry with the validation error appended. Prefill is the lighter alternative.

---
# 📘 Explained simply, with examples
> Added to understand the *why*, not just memorize.

## The core idea in one sentence
The Claude API is like **a waiter with no memory**: every time you talk to it, you have to remind it of the whole conversation. You build the memory, security and reliability around it.

## Diagram: the journey of a request
```mermaid
sequenceDiagram
    participant U as User
    participant B as Your backend
    participant C as Claude API
    U->>B: "What's my order?"
    B->>B: Load history + add system
    B->>C: POST /v1/messages (model, max_tokens, messages)
    C-->>B: content + stop_reason + usage
    B->>B: Validate output, log request-id
    B-->>U: Response (streaming if needed)
```
**Why it matters:** the key (API key) lives in *your backend*; the browser never sees it.

## Diagram: the tool use loop
```mermaid
flowchart TD
    A[You send messages + tools] --> B{stop_reason?}
    B -- end_turn --> Z[Done: show response]
    B -- tool_use --> C[Your code runs the tool]
    C --> D[You return tool_result in a user message]
    D --> A
    B -- max_tokens --> E[Truncated: raise limit or continue]
    B -- refusal --> F[Handle refusal]
```
**Golden rule:** `tool_use` → *you* execute → return `tool_result` → call again. Claude **never** runs your code.

## Diagram: which access mode do I choose?
```mermaid
flowchart TD
    S[Who is waiting for the response?] -->|A person, live| ST[Streaming]
    S -->|Nobody, overnight bulk job| BA[Batch API ~50% cheaper]
    S -->|Same huge prefix on every call| CA[Prompt caching]
    S -->|Same document across many calls| FI[Files API]
```

## Code example: basic call + stop_reason handling (Python)
```python
import anthropic
client = anthropic.Anthropic()          # reads ANTHROPIC_API_KEY from the environment (never hardcode!)

history = []                            # YOU keep the memory

def chat(user_text):
    history.append({"role": "user", "content": user_text})
    resp = client.messages.create(
        model="claude-sonnet-5-5",      # ⚠️ check current IDs in the docs
        max_tokens=1024,
        system="You are a concise support assistant.",  # top-level
        messages=history,
    )
    if resp.stop_reason == "max_tokens":
        print("⚠️ Truncated response")
    text = resp.content[0].text
    history.append({"role": "assistant", "content": text})
    print("request-id:", resp._request_id)   # save it for support
    return text
```

## Example: reliable structured output
```python
tools = [{
  "name": "log_ticket",
  "description": "Logs a classified support ticket.",
  "input_schema": {
    "type": "object",
    "properties": {
      "category": {"type": "string", "enum": ["billing", "technical", "other"]},
      "urgency":  {"type": "integer", "minimum": 1, "maximum": 5}
    },
    "required": ["category", "urgency"]
  }
}]
resp = client.messages.create(
    model="claude-haiku-5-5", max_tokens=300, tools=tools,
    tool_choice={"type": "tool", "name": "log_ticket"},   # forces the tool
    messages=[{"role": "user", "content": "I was charged twice!! urgent"}],
)
data = next(b.input for b in resp.content if b.type == "tool_use")
# validate with pydantic/zod; if it fails, retry sending the error to the model
```

## Example: correct retries
```python
import time, random
RETRYABLE = {429, 500, 529}
for attempt in range(5):
    try:
        return call()
    except APIStatusError as e:
        if e.status_code not in RETRYABLE: raise      # 400/401/403/404/413: do NOT retry
        delay = min(2 ** attempt, 30) + random.random()   # backoff + jitter
        time.sleep(delay)
```
(The official SDKs already retry 2 times by default.)

## 🌍 Real-world situations
| Situation | Decision | Reason |
|---|---|---|
| Customer support chat on a website | Backend proxy + streaming + history in DB | Secure key, good UX, stateless API |
| Label 2 million reviews tonight | Batch API + Haiku | Nobody is waiting; ~50% cheaper |
| Legal bot that queries the same 100-page contract | Files API + prompt caching | Avoids resending and re-paying for the prefix |
| Checkout that creates orders after tool use | Idempotency keys | Retries must not duplicate orders |
| 429 spikes on Black Friday | Queue + concurrency cap + backoff with jitter | Don't overload; honor `retry-after` |

## ⚠️ Common exam traps
- "Put the key in the frontend, obfuscated" → ❌ always backend.
- "Retry the 400" → ❌ it's your error; retrying won't fix it.
- "`system` as a role in messages" → ❌ it's a separate parameter.
- "temperature 0 guarantees valid JSON" → ❌ use schema + validation.
- Ignoring `stop_reason == max_tokens` and parsing truncated JSON → ❌.
- Streaming for offline bulk jobs → ❌ that's Batch.

## ✅ Self-check (answer without looking)
1. Why do you have to resend the history?
2. When do I use Batch and when streaming?
3. Which errors are retried and how?
4. How do I get JSON with a guaranteed schema?
5. Where does the `tool_result` go and in what order?
→ Practice in [[11 Practice Exam]] (questions 1–18).
