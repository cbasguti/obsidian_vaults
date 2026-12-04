---
tags: [ccar-f, domain3]
---
# 03 Claude Code Configuration & Workflows (20%)
Back: [[00 Home]] · Scenarios: [[06 Exam Scenarios]] · Traps: [[07 Anti-Patterns & Distractors]]

**What this domain tests:** whether you know *where* each kind of Claude Code configuration lives and *who* it reaches (CLAUDE.md levels, commands, skills, path rules), when to plan vs execute, how to iterate effectively, and how to run Claude Code headless in CI (~12 items).
**Scenarios that lean on it:** 2 Code Generation with Claude Code · 4 Developer Productivity with Claude · 5 Claude Code for Continuous Integration.

## 3.1 CLAUDE.md hierarchy, scoping and modular organisation
| Level | Location | Shared via VCS? | Use for |
|---|---|---|---|
| **User** | `~/.claude/CLAUDE.md` | ❌ No, only you | Personal preferences |
| **Project** | `.claude/CLAUDE.md` or root `CLAUDE.md` | ✅ Yes | Team standards |
| **Directory** | `CLAUDE.md` in a subdirectory | ✅ Yes | Conventions for that subtree |

- **`@import`** keeps CLAUDE.md modular: import per-package standards files selectively.
- **`.claude/rules/`** holds topic files (`testing.md`, `api-conventions.md`, `deployment.md`) instead of one monolithic CLAUDE.md.
- **`/memory`** shows which memory files are loaded → diagnose inconsistent behaviour.
- Same "project = shared, user = personal" logic as MCP scopes (`.mcp.json` vs `~/.claude.json`) → [[02 Tool Design & MCP Integration]] (2.4).
- Classic bug: a **new teammate doesn't get an instruction** because it lives in someone's **user-level** file.

> ⚠️ **Product note:** real Claude Code also has an enterprise/managed-policy CLAUDE.md and a personal `CLAUDE.local.md`. The exam uses the three levels above.

🎯 Exam signal: "works for me, not for my new colleague" → **instruction is in `~/.claude/CLAUDE.md`; move it to project level**. "Which files are loaded?" → **`/memory`**.

## 3.2 Custom slash commands and skills
| | Slash command | Skill | CLAUDE.md |
|---|---|---|---|
| Location (project) | `.claude/commands/` | `.claude/skills/<name>/SKILL.md` | `CLAUDE.md` |
| Location (personal) | `~/.claude/commands/` | `~/.claude/skills/` (different name) | `~/.claude/CLAUDE.md` |
| Loaded | When invoked | **On demand**, task-specific | **Always** |
| Holds | Reusable prompt | Procedure + config (frontmatter) | Universal standards |

**SKILL.md frontmatter the exam names:**
| Key | Effect | Example use |
|---|---|---|
| **`context: fork`** | Runs in an **isolated sub-agent context**; output doesn't pollute the main conversation | Verbose codebase analysis, brainstorming |
| **`allowed-tools`** | Restricts tools while the skill runs | File writes only, no destructive Bash |
| **`argument-hint`** | Prompts for required parameters | `[ticket-id]` |

- Personal variant of a team skill → put it in `~/.claude/skills/` **under a different name** so teammates are unaffected.

> ⚠️ **Product note:** current Claude Code has folded custom commands into skills (both still work and both create `/name`). The exam keeps them separate as above.

🎯 Exam signal: "share a `/review` command with the whole team" → **`.claude/commands/` in the repo**. Not `~/.claude/commands/`, not CLAUDE.md, and **`.claude/config.json` does not exist**.

## 3.3 Path-specific rules
- `.claude/rules/*.md` with YAML frontmatter **`paths:`** globs → **activate only when editing matching files** (saves context and tokens).
- **Glob rules beat directory CLAUDE.md** for conventions that **span directories** (test files scattered everywhere).

| Need | Best fit | Why not the others |
|---|---|---|
| Test conventions for `**/*.test.tsx` across the repo | **`.claude/rules/` with `paths:`** | Root CLAUDE.md relies on inference; directory CLAUDE.md is bound to one folder; skills need invoking |
| Terraform rules | `paths: ["terraform/**/*"]` | Loads only when touching Terraform |
| Conventions for one package only | Directory CLAUDE.md (or rule) | Either works; folder-bound is fine here |

🎯 Exam signal: "test files are spread across many directories" → **`.claude/rules/testing.md` with `paths: ["**/*.test.tsx"]`**.

## 3.4 Plan mode vs direct execution
| Plan mode | Direct execution |
|---|---|
| Large-scale changes, **multiple valid approaches** | Simple, well-scoped change |
| Architectural decisions, multi-file edits | One validation check in one function |
| Monolith → microservices; library migration across **45+ files**; choosing an integration approach | Single-file bug fix with a clear stack trace; add a date-validation conditional |
| Safe exploration before committing → prevents rework | Fast, no planning overhead |

- Best combo: **plan first, then implement with direct execution**.
- The **Explore subagent** isolates verbose discovery and returns summaries → prevents context exhaustion in multi-phase work (see [[05 Context Management & Reliability]] 5.4).

🎯 Exam signal: "restructure into microservices" / "45+ files" → **plan mode first** (not "start directly and let the design emerge").

## 3.5 Iterative refinement
| Technique | When |
|---|---|
| **2–3 concrete input/output examples** | Prose instructions interpreted inconsistently |
| **Test-driven iteration** | Write tests (behaviour, edge cases, performance) first, share the failures |
| **Interview pattern** | Unfamiliar domain: Claude asks questions first (cache invalidation, failure modes) |
| **One message** for interacting problems | Fixes depend on each other |
| **Sequential** fixes | Problems are independent |

- Name specific edge cases as test cases (e.g. nulls in migration scripts).

🎯 Exam signal: "Claude keeps misreading the format description" → **give 2–3 I/O examples**. "Domain I don't know well" → **interview pattern**.

## 3.6 Claude Code in CI/CD
| Need | Answer |
|---|---|
| Run without a human / job hangs waiting for input | **`claude -p "..."`** (`--print`) |
| Machine-readable output for PR comments | **`--output-format json`** + **`--json-schema`** |
| CI context (test standards, fixtures, review criteria) | **CLAUDE.md** in the repo |
| Reliable review of generated code | **Independent instance** (session isolation), not the generating session |
| Re-review after fixes | Include prior findings; report **only new or still-unaddressed** issues |
| Test generation | Provide existing test files so it doesn't duplicate them |

- **Fake / wrong answers:** `CLAUDE_HEADLESS=true` (doesn't exist), `--batch` (doesn't exist), `< /dev/null` (a workaround, not the answer).
- Overnight, non-blocking jobs → Message Batches; blocking pre-merge checks → synchronous ([[04 Prompt Engineering & Structured Output]] 4.5).

🎯 Exam signal: "CI pipeline hangs" → **`-p`**. "Post findings as inline PR comments" → **`--output-format json --json-schema`**.

---
# 📘 Explained simply, with examples

## The core idea
Claude Code configuration is **an office handbook system**: the company handbook everyone gets (project CLAUDE.md), your personal sticky notes nobody else sees (user level), signs posted only in specific rooms (path rules), and procedure binders you pull off the shelf when needed (commands and skills).

## Diagram: where does this configuration go?
```mermaid
flowchart TD
    Q["I want Claude Code to..."] --> A{"Applies to every task?"}
    A -- "Yes" --> B{"Whole team?"}
    B -- "Yes" --> P["Project CLAUDE.md / .claude/rules/"]
    B -- "Only me" --> U["~/.claude/CLAUDE.md"]
    A -- "Only for certain files" --> R[".claude/rules/*.md with paths: globs"]
    A -- "Only when I ask" --> C{"Needs isolation, tool limits or args?"}
    C -- "Yes" --> S[".claude/skills/name/SKILL.md"]
    C -- "No, simple prompt" --> CMD[".claude/commands/name.md"]
    A -- "Must be guaranteed" --> H["Hook (deterministic)"]
```

## Diagram: plan vs direct
```mermaid
flowchart LR
    T["Task"] --> Q{"Multi-file, architectural,<br/>or several valid approaches?"}
    Q -- "Yes" --> PM["Plan mode: explore + plan"] --> AP["Approve plan"] --> DE["Direct execution"]
    Q -- "No" --> DE
    PM -. "verbose discovery" .-> EX["Explore subagent returns summary"]
```

## Diagram: CI review pipeline
```mermaid
sequenceDiagram
    participant CI as CI job
    participant G as Claude (generator)
    participant R as Claude (independent reviewer)
    participant PR as Pull request
    CI->>G: claude -p "write tests for changed files"
    G-->>CI: new tests
    CI->>R: claude -p "review diff" --output-format json --json-schema
    R-->>CI: findings JSON
    CI->>PR: post inline comments (only new/unaddressed issues)
```

## Example: modular project CLAUDE.md
```markdown
# Project standards (shared, committed)
- Run `pnpm test` before proposing a commit.
- API errors follow RFC 7807.
@docs/standards/typescript.md
@packages/billing/STANDARDS.md
```

## Example: `.claude/rules/testing.md` (path-specific)
```markdown
---
paths: ["**/*.test.tsx", "**/*.test.ts"]
---
# Test conventions
- Use React Testing Library; query by role, never by CSS class.
- One behaviour per `it()`. Shared fixtures live in `test/fixtures/`.
```

## Example: team slash command `.claude/commands/review.md`
```markdown
Review the current git diff. Report only bugs and security issues
(not style). For each: file, line, issue, severity, suggested fix.
```

## Example: skill `.claude/skills/codebase-audit/SKILL.md`
```markdown
---
name: codebase-audit
description: Maps a module's structure, dependencies and test coverage gaps.
context: fork
allowed-tools: Read, Grep, Glob
argument-hint: [module-path]
---
Audit the module at $ARGUMENTS. Return a 10-line summary:
entry points, key dependencies, untested high-risk functions.
```
`context: fork` keeps the long exploration out of the main conversation; `allowed-tools` makes it read-only.

## Example: a Claude Code hook (`.claude/settings.json`)
```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Edit|Write",
      "hooks": [{ "type": "command", "command": "./scripts/format-edited-file.sh" }]
    }],
    "PreToolUse": [{
      "matcher": "Bash",
      "hooks": [{ "type": "command", "command": "./scripts/block-prod-commands.sh" }]
    }]
  }
}
```
> ⚠️ **Product note:** in Claude Code a `PreToolUse` command hook that **exits with code 2** blocks the tool call and its stderr is shown to Claude. Hooks are deterministic; CLAUDE.md is guidance. Hook concepts on the exam sit mostly in D1 → [[01 Agentic Architecture & Orchestration]] (1.5).

## Example: Claude Code in CI
```bash
claude -p "Review the diff in this PR against our CLAUDE.md review criteria. \
Previously reported findings: $(cat prior_findings.json). Report only new or unaddressed issues." \
  --output-format json \
  --json-schema '{"type":"object","properties":{"findings":{"type":"array","items":{"type":"object","properties":{"file":{"type":"string"},"line":{"type":"integer"},"severity":{"type":"string","enum":["critical","major","minor"]},"issue":{"type":"string"},"fix":{"type":"string"}},"required":["file","line","severity","issue"]}}},"required":["findings"]}' \
  > review.json
# then a script turns review.json into inline PR comments
```
❌ Traps: `CLAUDE_HEADLESS=true claude ...`, `claude --batch ...`, settings in `.claude/config.json`.

## 🌍 Real-world situations
| Situation | Decision | Reason |
|---|---|---|
| New hire's Claude ignores the team's API conventions | Move rules from `~/.claude/CLAUDE.md` to project CLAUDE.md / `.claude/rules/` | User level isn't shared via git |
| Test conventions ignored for tests spread across 30 folders | `.claude/rules/testing.md` with `paths:` globs | Loads only for matching files, across directories |
| Team wants a shared `/security-review` | `.claude/commands/security-review.md` committed | Project scope reaches everyone |
| Big codebase analysis floods the main context | Skill with `context: fork` or Explore subagent | Isolated context, summary back |
| Splitting a monolith into microservices | Plan mode, then direct execution | Multiple valid approaches; avoid rework |
| Nightly CI review job hangs | `claude -p` + `--output-format json --json-schema` | Non-interactive, structured output |
| Claude reviews code it just wrote and misses bugs | Separate, independent review instance | Same-session self-review keeps its blind spots |

## ⚠️ Common exam traps
- ❌ `.claude/config.json`, `CLAUDE_HEADLESS`, `--batch` → **don't exist**.
- ❌ Personal `~/.claude/commands/` or user CLAUDE.md for something the team needs.
- ❌ One giant root CLAUDE.md, or directory CLAUDE.md files for cross-cutting test conventions → **path rules**.
- ❌ Skills for conventions that must always apply → skills are on-demand; use CLAUDE.md/rules.
- ❌ Direct execution "and let the architecture emerge", or "switch to plan mode only if problems appear".
- ❌ Same session generates and reviews code; or relying on extended thinking instead of an independent reviewer.
- ❌ Re-review that re-flags everything already reported.
- ❌ Cursor/Codex conventions (`.cursorrules`, Codex's `AGENTS.md`) presented as Claude Code configuration.

## ✅ Self-check (answer without looking)
1. Name the three CLAUDE.md levels, their paths, and which one is not shared via git.
2. What do `context: fork`, `allowed-tools` and `argument-hint` do in SKILL.md?
3. Why do `.claude/rules/` with `paths:` beat directory CLAUDE.md files for test conventions?
4. Give one plan-mode and one direct-execution example from the guide.
5. Which three flags make a CI review non-interactive and machine-readable? Which three are fake?
6. How do you diagnose which memory files are loaded?
→ Practice in [[10 Practice Exam]] (scenarios 2, 4, 5).
