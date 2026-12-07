---
tags: [ccar-p, domain7]
---
# 07 Developer Productivity & Operational Enablement (8%)
Back: [[00 Home]] · Artifacts: [[08 Artifact Review Playbook]] · Traps: [[09 Anti-Patterns & Distractors]] · Delta: [[16 Foundations vs Professional]]

**What this domain tests:** whether you can take a Claude Code workflow from **one team to the whole organization** safely: package it as a plugin, distribute it through a marketplace, decide what managed settings enforce centrally, configure permission modes / hooks / subagents / headless runs for a stated automation level, and keep **humans accountable** for AI-generated code (≈5 scored items, 60 × 8%). Only 3 skills: **cheap points**.
**Skills:** 7.1 Packaging and distributing Claude Code workflows · 7.2 Agent SDK and Claude Code configuration · 7.3 Accountability for AI-generated code

> [!info] The one rule for this domain
> **Enforce centrally what must hold everywhere; leave to teams what is preference.** Anything that must stay safe when nobody is watching (unattended, CI, headless) is a **deterministic setting or hook delivered by managed settings**, not a CLAUDE.md line or a convention. And a human — not the agent, not an AI reviewer — owns every merged change.

> [!note] Foundations refresher (assumed)
> From CCAR-F: the **CLAUDE.md hierarchy** (user `~/.claude/CLAUDE.md` = personal, project = shared via git, directory = subtree); `.claude/rules/` with `paths:`; skills (`.claude/skills/<name>/SKILL.md`, on demand, `allowed-tools`, `context: fork`) vs commands; **hooks are deterministic, CLAUDE.md is guidance** (`PreToolUse` exit code 2 blocks); `.mcp.json` (project) vs user MCP scope; **`claude -p`** for CI with `--output-format json`; **independent review instance** rather than self-review. CCAR-P adds org-wide distribution, enforcement precedence and accountability. Refresh in the Foundations vault (Claude Code configuration note) · delta: [[16 Foundations vs Professional]].

---

## 7.1 Packaging and Distributing Claude Code Workflows
> Guide (paraphrased): package and distribute a Claude Code workflow **proven on one team** across an organization — plugin contents (**skills, hooks, subagents, commands, MCP configuration**), **marketplace**, **managed settings** — and decide which controls are **enforced centrally vs left to teams** so the workflow **stays safe when it runs unattended**.

### What goes in a plugin
```text
release-review-plugin/
├── .claude-plugin/plugin.json      # name, version, description, author
├── skills/release-review/SKILL.md  # the procedure (+ scripts), loaded on demand
├── commands/release-check.md       # user-invoked /release-check
├── agents/security-reviewer.md     # subagent definition (own prompt, tools, model)
├── hooks/hooks.json                # PreToolUse/PostToolUse policy, formatters
└── .mcp.json                       # MCP servers the workflow needs (e.g. issue tracker)
```
| Component | Use it for | Not for |
|---|---|---|
| **Skills** | Reusable procedures and domain knowledge, loaded when relevant | Rules that must always hold |
| **Commands** | Explicit user-triggered entry points | Background enforcement |
| **Subagents** | Isolated context + restricted tools for a sub-task (review, exploration) | Sharing the main session's full permissions |
| **Hooks** | Deterministic checks/actions on lifecycle events (block, format, log) | Judgment calls |
| **MCP configuration** | The connections the workflow depends on, versioned with it | Granting broad scopes "just in case" |

### Distribution: marketplace
- A **plugin marketplace** is a catalog (typically a git repo with a marketplace manifest) listing plugins and their sources; users or admins add the marketplace, then install/enable plugins by name.
- An **internal marketplace** gives the org one reviewed, versioned source: owner, changelog, security review of hooks/scripts/MCP servers, pinned versions, rollback.
- Treat plugins as **code and supply chain**: PR review, evals for skills, CODEOWNERS on the marketplace repo ([[05 Governance, Safety & Risk Management]] 5.2 on third-party Skills).

### Central enforcement vs team choice
| Enforce centrally (managed settings / managed plugins) | Leave to teams (project / user settings) |
|---|---|
| **Deny rules** for secrets, destructive commands, prod access | Allow rules for their own build/test commands |
| **Disable `bypassPermissions`** (and restrict other permissive modes where needed) | Choice of `default` / `acceptEdits` / `plan` for interactive work |
| **Required policy hooks** (e.g. block destructive Bash, secret scanning); optionally allow only managed hooks | Formatter/linter hooks, convenience hooks |
| **MCP server allowlist** and approved marketplaces | Which approved servers a project enables |
| Telemetry, gateway/auth, model allowlist | Skills and commands for team procedures |
| Org standards that must always apply (managed CLAUDE.md / policy) | Team CLAUDE.md conventions, personal preferences |

**Precedence:** managed (enterprise) settings sit **above** command-line, local, project and user settings, so teams can't override them.

> ⚠️ **Product note:** exact managed-settings keys (e.g. for restricting marketplaces, enabling plugins org-wide, allowing only managed hooks or managed permission rules, disabling bypass mode, MCP allow/deny lists), file locations and plugin manifest fields have changed across Claude Code releases. Know the pattern; verify keys in the settings/plugins docs.

### Worked mini-example
Team A built a release-review workflow (skill + review subagent + `PreToolUse` hook blocking `git push --force` + Jira MCP). Leadership wants every team to run it, including **nightly unattended** in CI.
- Package as a **plugin**, publish in the **internal marketplace**, pin the version.
- **Managed settings**: approved marketplace only, the plugin enabled org-wide, the force-push/secret hooks **required**, `bypassPermissions` disabled, Jira MCP on the allowlist with minimal scopes.
- Teams choose: whether to run it interactively, their own test commands, extra team skills.
- Wrong: teams copy the files (drift), rules in the plugin's CLAUDE.md (guidance only), the hook only in project settings (overridable).

🎯 Exam signal: "proven on one team → roll out org-wide" → **plugin + internal marketplace + managed settings**. "Must stay safe unattended" → **centrally enforced deny rules / hooks / no bypass**, not conventions. Leave preferences to teams.

---

## 7.2 Agent SDK and Claude Code Configuration
> Guide (paraphrased): configure the Claude Agent SDK or Claude Code — **permission modes** (`default`, `acceptEdits`, `plan`, `auto`, `dontAsk`, `bypassPermissions`), **hooks**, **subagent definitions**, **headless or CI operation** — to support a team workflow within stated **safety and automation guardrails**.

### Permission modes
| Mode | Behavior | Use when | Avoid when |
|---|---|---|---|
| **`default`** | Asks the first time each kind of action needs permission (per allow/ask/deny rules) | Interactive work, unfamiliar repos | Unattended runs (it would wait for a human) |
| **`acceptEdits`** | Auto-approves **file edits** in the working tree; other actions (e.g. Bash) still follow rules/prompts | Trusted interactive coding where reviewing each edit is friction | Untrusted repos/content |
| **`plan`** | **Read-only**: explore and propose a plan, no edits or commands | Large or risky changes, design before execution | When work must actually be executed |
| **`auto`** | Proceeds without prompts while a **separate safety check/classifier** reviews actions and blocks risky ones | Long interactive or semi-attended sessions where prompts are fatigue but some protection is needed | As the sole control for irreversible or production actions |
| **`dontAsk`** | **Never prompts**: anything not pre-approved by allow rules is **denied** | Headless/CI with an explicit **allowlist** — deterministic, fails closed | Exploratory work needing new tools |
| **`bypassPermissions`** | Skips permission checks entirely | Only inside an **isolated sandbox/container** with no prod credentials or sensitive network access | Anywhere else; typically **disabled by managed settings** |

> ⚠️ **Product note:** `auto` and `dontAsk` are newer modes. `auto` relies on a model-based safety review whose exact behavior (what it blocks, availability by plan/admin setting) may change; `dontAsk` semantics are "deny unless allowed". Rule evaluation is deny > ask > allow; hooks run on tool events and can block regardless of a permissive mode — verify interaction details in current docs.

### Choosing the mode for the stated guardrail
| Stated situation | Configuration |
|---|---|
| "Nightly CI job must never hang and never run anything unapproved" | `claude -p` + **`dontAsk`** + explicit `allowedTools` (e.g. `Read`, `Edit`, `Bash(npm test:*)`) + `--max-turns` + JSON output |
| "Developers waste time approving every edit in trusted repos" | **`acceptEdits`** (Bash still governed by rules) |
| "Agent must design a migration before touching code" | **`plan`**, then switch to execution after approval |
| "Fully autonomous refactor in a throwaway container" | **`bypassPermissions`** acceptable **only** in the sandbox; still no prod creds |
| "Must never `terraform apply` regardless of mode" | **Deny rule + `PreToolUse` hook**, delivered via managed settings |

### Hooks, subagents, headless
- **Hooks** (`PreToolUse`, `PostToolUse`, session/stop events, …): deterministic policy and automation around tool calls. In the SDK, hooks are callbacks; a runtime **permission callback** can approve/deny individual tool calls programmatically (your own HITL).
- **Subagent definitions** (`.claude/agents/<name>.md`, plugin `agents/`, or programmatic in the SDK): `name`, `description` (when to delegate), system prompt, **restricted `tools`**, optional `model`. Use them to give a reviewer read-only tools or an explorer an isolated context ([[01 Solution Design & Architecture]] 1.4).
- **Headless / CI**: `claude -p "<task>"` (non-interactive) with `--permission-mode`, `--allowedTools` / `--disallowedTools`, `--max-turns`, `--output-format json` (or `stream-json`); in the SDK, the same options as parameters. Credentials via the CI secret store or short-lived tokens, never in the prompt.

```bash
# CI: review job that can read and run tests, nothing else, and can't hang
claude -p "Review this PR diff against CLAUDE.md criteria; report findings as JSON." \
  --permission-mode dontAsk \
  --allowedTools "Read,Grep,Glob,Bash(npm test:*)" \
  --max-turns 25 --output-format json > review.json
```
> ⚠️ **Product note:** SDK option names (e.g. whether filesystem settings and CLAUDE.md are loaded by default, how subagents are declared programmatically) and CLI flag spellings evolve; the exam tests the configuration pattern.

🎯 Exam signal: "unattended / CI, must not hang, must not exceed scope" → **headless `-p` + `dontAsk` with an allowlist + max turns** (fails closed). "Trusted interactive, too many edit prompts" → **`acceptEdits`**. "Plan before changing" → **`plan`**. "`bypassPermissions` on a developer laptop / with prod creds" → **wrong**. Must-never rules → **deny rules + hooks**, centrally managed.

---

## 7.3 Accountability for AI-Generated Code
> Guide (paraphrased): analyze the review and accountability process of a team adopting AI-assisted development, and identify **the control that preserves human ownership** of AI-generated code.

### Controls that preserve ownership
| Control | What it guarantees | Deterministic? |
|---|---|---|
| **Required human review** via **branch protection** (required approvals, required status checks, no direct pushes to main) | Nothing merges without an accountable human approving | ✅ |
| **CODEOWNERS** with "require review from code owners" on sensitive paths (auth, payments, infra, migrations) | The *right* human reviews high-risk areas | ✅ |
| **Independent review** | Reviewer ≠ the generating session, and the **approving human ≠ the agent or its bot identity**; the person who prompted the change doesn't self-approve where separation is required | ✅ (enforced by platform rules) |
| **Attribution / provenance** (commit trailers such as `Co-Authored-By`, PR labels, agent identity) | Traceability: which changes were AI-assisted, by which tool/config, submitted by whom | Records, not a gate |
| **Deterministic verification** (tests, type checks, SAST, dependency scans) | Objective evidence for the reviewer | ✅ |
| **AI code review** (advisory, calibrated) | Extra findings, triage | Input to the human, **not the approver** |
| **Separation of duties for agents** | The agent can't approve its own PR, edit CI/branch rules, or weaken tests that verify it | ✅ |

### Accountability principles
- The **human who submits or approves** the change owns it — "Claude wrote it" doesn't move accountability.
- Reviewers review the **diff and the evidence** (tests, scans), not the agent's summary of its work.
- Higher risk → stronger gate (CODEOWNERS, two approvers). AI-PR volume is a **design problem**: small PRs, risk labels, deterministic checks first; calibrate AI reviewers before they gate ([[04 Evaluation, Testing & Optimization]] 4.3).

### Worked mini-example
A team lets its coding agent open PRs; a second Claude instance reviews and, when it finds no issues, a bot account **auto-approves and merges**. A payment bug ships.
- Missing control: **no accountable human approval**. The approver is an AI identity.
- Fix: branch protection requiring **human approval** (code owners for `payments/`), the bot can comment but not approve, required status checks; keep the AI review as advisory input; attribute AI-assisted commits.
- Wrong: "improve the reviewer prompt", "add CLAUDE.md: write secure payment code", "post-merge audit of AI PRs" (detective), "ban AI tools" (disproportionate).

🎯 Exam signal: "who owns AI-generated code / AI PRs merged without real review" → **required human review enforced by branch protection + CODEOWNERS on sensitive paths + independent reviewer + attribution**. AI review assists; it never becomes the accountable approver.

---

## Common distractors
| Distractor | Why it's wrong | Right move |
|---|---|---|
| Copy the workflow files into every repo | Drift, no central updates or review | Plugin + internal marketplace (7.1) |
| Org rules in a project/plugin CLAUDE.md; or enforce *everything* centrally | Guidance is overridable; total control blocks team variation | Central for must-hold, team for preference (7.1) |
| `default` mode in CI | Waits for a human; job hangs | `-p` + `dontAsk` + allowlist (7.2) |
| `bypassPermissions` for convenience | No guardrails | Only in isolated sandboxes; disable centrally (7.2) |
| `auto` mode as the control for prod actions | Model-based review isn't a hard gate | Deny rules, hooks, approval gates (7.2) |
| AI reviewer or bot approves merges | No human ownership | Branch protection + human/code-owner approval (7.3) |
More traps: [[09 Anti-Patterns & Distractors]] · reading settings files and CI configs: [[08 Artifact Review Playbook]].

## ✅ Self-check
1. Name the five plugin components the guide lists and one thing each is *not* for.
2. Which controls should managed settings enforce for a workflow that runs unattended, and what stays with teams?
3. For each permission mode, give one situation where it fits and one where it's wrong.
4. Write the CLI shape for a CI job that can't hang and can only read files and run tests.
5. A bot approves AI-generated PRs after an AI review passes. What single control restores human ownership?
→ Practice in [[12 Practice Exam]] (D7 items).
