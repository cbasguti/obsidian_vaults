---
tags: [ccdv-f, cheatsheet]
---
# 09 Cheat Sheet — Traps & Rapid-Fire
Back: [[00 Home]]

| Trap | Truth |
|---|---|
| "Claude remembers the conversation" | API stateless; resend history |
| `system` role message | `system` is top-level param |
| temp 0 = deterministic | more, not guaranteed |
| Retry on 400 | never; fix request |
| Retry 429 immediately | backoff+jitter, honor `retry-after` |
| Put API key in frontend | proxy via backend |
| Prompt says "never do X" = safe | enforce with hook/code |
| Tool result text from web is trustworthy | untrusted data |
| Agent for everything | workflow first |
| Opus always best | cheapest tier that passes evals |
| Batch for chat UX | batch = async/offline only |
| Cache dynamic content first | static prefix first, dynamic last |
| `max_tokens` optional | required |
| Ignore `stop_reason` | check `max_tokens`, `tool_use`, `refusal` |
| `budget_tokens` ≥ `max_tokens` | must be < max_tokens, ≥1024 |
| One tool_result per message only | return all parallel results together |
| MCP resources = model actions | tools=model, resources=app, prompts=user |
| CLAUDE.md enforces rules | advisory; hooks/permissions enforce |
| LLM judge needs no validation | calibrate vs human |

## Numbers
720/1000 pass · 53 Qs · 120 min · batch ≈ −50% · cache read ≈ 0.1× (or less depending on model) · write 1.25×(5m)/2×(1h) · `budget_tokens` min 1024 and < max_tokens (older models only; 4.7+/5.x use adaptive + `output_config.effort`) · SDK default retries 2
