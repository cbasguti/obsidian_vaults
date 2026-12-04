---
tags: [ccdv-f, domain3]
---
# 07 Claude Code (3.1%)
Back: [[00 Home]]

- **CLAUDE.md**: persistent project instructions loaded each session. Hierarchy: user `~/.claude/CLAUDE.md` → project `./CLAUDE.md` (commit it) → subdirectory files. Keep concise; `#`/`/memory` to edit; supports `@imports`.
- **Slash commands**: built-ins (`/clear`, `/compact`, `/memory`, `/mcp`, `/agents`, `/init`, `/resume`…); custom = markdown in `.claude/commands/` (project) or `~/.claude/commands/` (user)
- **Skills**: folder with `SKILL.md` (+ scripts/resources) in `.claude/skills/`; loaded on demand when description matches (progressive disclosure)
- **Subagents**: `.claude/agents/*.md`, own system prompt, tools, separate context
- **Hooks**: shell commands on lifecycle events (`PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop`, `SessionStart`…) configured in `settings.json`; **deterministic** (vs. prompts which are advisory)
- **Permissions**: allow/ask/deny rules in settings; modes incl. plan mode (read-only planning), accept-edits
- **Sessions**: `--continue`/`--resume`; `/clear` resets context; `/compact` summarizes
- **Headless/CI**: `claude -p "prompt"` (+ `--output-format json`)
- **MCP**: `claude mcp add …`, `.mcp.json` for team-shared servers
- Settings precedence: enterprise > local > project > user (verify in docs)
- Rule of thumb: always-true guidance → CLAUDE.md · reusable procedure → skill/command · must-enforce → hook/permission · isolate work → subagent

---
# 📘 Explained simply, with examples

## The core idea
Claude Code is **a coding agent in your terminal**. It is configured in layers, depending on how strict the rule must be:
**Suggestion → CLAUDE.md · Reusable procedure → Skill/command · Obligation → Hook/permission · Isolated work → Subagent.**

## Diagram: where do I put each thing?
```mermaid
flowchart TD
    Q[I want Claude Code to...] --> A{Must it ALWAYS be followed without exception?}
    A -- Yes --> H[PreToolUse hook or deny permission]
    A -- No --> B{Is it project context/style?}
    B -- Yes --> C[CLAUDE.md]
    B -- No --> D{Reusable procedure?}
    D -- Yes --> S[Skill or slash command]
    D -- No --> SA[Subagent if I need to isolate context]
```

## Examples
`CLAUDE.md` (short and useful):
```markdown
# Project
- Tests: `npm test`. Style: strict TypeScript.
- Endpoints live in src/api/. Don't touch old migrations.
```
Custom command `.claude/commands/review.md`:
```markdown
Review the git diff changes looking for bugs and missing tests. Summarize in 5 points.
```
Skill: `.claude/skills/weekly-report/SKILL.md` with `name`, `description` and steps; it is loaded **only when the description matches** (progressive disclosure).

Hook that blocks `rm -rf` (in `settings.json`, sketch):
```json
{"hooks": {"PreToolUse": [{"matcher": "Bash",
  "hooks": [{"type": "command", "command": "./scripts/block-rm-rf.sh"}]}]}}
```
Headless CI mode: `claude -p "Fix the broken tests" --output-format json`

## 🌍 Real-world situations
| Situation | Tool |
|---|---|
| "Always use pnpm, not npm" | CLAUDE.md |
| "Never read `.env`" | `deny` permission / hook |
| "Generate the weekly report with our template" | Skill |
| Investigate 40 files without filling the main context | Subagent |
| Run it in a CI pipeline | `claude -p` |
| Connect to GitHub/Jira | `claude mcp add` / `.mcp.json` |

## ⚠️ Traps
- Believing CLAUDE.md *enforces* → it is guidance, not a guarantee.
- Writing a giant CLAUDE.md → noise and wasted context.
- Confusing `.claude/commands/` (commands) with `.claude/skills/<name>/SKILL.md` (skills).
- Low-weight domain (~3%): don't spend too much time here.

## ✅ Self-check
1. Golden rule: what goes in CLAUDE.md, skill, hook, subagent? 2. Where do skills and commands live? 3. `/clear` vs `/compact`.
→ [[11 Practice Exam]] (questions 51–52).
