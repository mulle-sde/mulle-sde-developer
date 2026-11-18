# OpenCode Agent/Skill Architecture — What We Know

## Directory Structure

```
.opencode/
├── agents/           ← agent definitions (system prompts + permissions)
│   ├── primary.md    ← the main agent users interact with
│   ├── subagent1.md  ← subagent (dispatched by primary via task tool)
│   └── subagent2.md
└── skills/           ← knowledge files loaded into agent context
    ├── skill-name/
    │   └── SKILL.md  ← loaded when agent has skill permission
    └── other-skill/
        ├── SKILL.md
        └── sub-file.md
```

## Lifecycle: task skills

`.opencode/skills/` carries executable runbooks, one per developer intent, not
one per role. Each skill names the commands to run, the howto address to load
for depth, and the check that proves the work happened.

| Skill | Intent |
|---|---|
| `sde-howto` | query the knowledge base (`roles`, `topics`, `search`, `load`) |
| `sde-project` | init, add/move/remove sources, extensions, settings |
| `sde-deps` | dependencies, libraries, propagation failures |
| `sde-build` | check, craft, clean, log, staleness |
| `sde-test` | isolated `test/` project, goldens, coverage |
| `sde-debug` | crash, hang, gdb, doctor |
| `sde-troubleshoot` | stale or inconsistent project, cache, and generated state |
| `sde-code` | APIs, symbols, styleguide, layout |
| `sde-platform` | cross-compiling and UI backends |

Role names survive only as howto addresses and agent lanes. Knowledge stays in
repo-owned bundles:

```text
asset/howto/coder/mulle-event/index.md
asset/howto/coder/mulle-event/quirks.md
asset/howto/coder/mulle-event/patterns.md
```

loaded at runtime:

```bash
mulle-sde howto load coder mulle-event
mulle-sde howto search "mulle-event quirks"
mulle-sde api apropos "mulle-event"
```

For a one-shot question without starting the TUI:

```bash
mulle-sde howto ask "How do I add a dependency?"
```

`howto ask` uses `mulle-ai` with a non-agentic provider and attaches the
subscribed howto files as context. It does not require this extension and does
not run shell commands.

The old per-role skills (`coder`, `verifier`, ...) were retired. They repeated
the same discovery boilerplate and never carried a command runbook.

## Refined handoff model

To recover some of the benefit of the old specialized coders, the orchestrator
should behave as the topic selector:

1. classify the task by fixed role
2. pick exactly one topic bundle for that role
3. dispatch one narrow task packet to the generic role agent

For coder dispatches, the chosen topic bundle acts as the selected
specialization for that one task. The coder should load that one topic and
execute the packet, not rediscover or broaden into multiple topics unless the
packet explicitly says `topic: none`.

If a user request spans multiple topics, the orchestrator should split it into
multiple coder dispatches instead of giving one coder a vague multi-topic plan.

## Restored verify loop

The orchestrator should not stop at coder output for implementation work. The
default loop is now:

1. `coder` implements with one selected coding topic
2. `verifier` checks the result with one selected verification topic
3. if verification fails, `debugger` or a narrowed coder fix packet is
   dispatched

For MulleUI application, widget, view, demo, and event-path work, verification
should prefer behavior checks over compile-only checks. If a replay-oriented
verifier topic exists, the orchestrator should select it and hand the verifier a
scenario that exercises the interaction path.

## Agent Frontmatter

```yaml
---
description: What this agent does (shown in /agents list)
mode: primary | subagent
hidden: true          # optional — hides from /agents list but still dispatchable
permission:
  edit:
    "pattern": allow | deny
  bash:
    "pattern": allow | deny
  skill:
    "skill-name": allow
  task:
    "agent-name": allow
---
```

## Critical Permission Rules

### Last matching rule wins

Rules are evaluated by pattern match. **The last matching rule wins.** Put the
catch-all `"*"` rule FIRST, and more specific rules AFTER it.

```yaml
# ✅ CORRECT: deny-all first, then whitelist specific commands
bash:
  "*": deny
  "mulle-sde craft*": allow
  "cat *": allow

# ❌ WRONG: deny-all LAST kills the tool entirely
bash:
  "mulle-sde craft*": allow
  "cat *": allow
  "*": deny              # THIS DISABLES THE BASH TOOL COMPLETELY
```

### `"*": deny` as the ONLY/LAST rule disables the tool

If `"*": deny` is the last (or only) rule for a permission type, the tool
is disabled entirely — the model cannot use it at all.

### Correct patterns:

```yaml
# ✅ Bash enabled, default deny, specific commands whitelisted
bash:
  "*": deny
  "mulle-sde craft*": allow
  "cat *": allow

# ✅ Task enabled, specific agents allowed
task:
  "agent1": allow
  "agent2": allow

# ✅ Edit enabled, specific files allowed, default deny
edit:
  "*": deny
  "PLAN.md": allow
  "src/*.m": allow
```

### Summary of behavior:

| Permission syntax | Tool enabled? | Effect |
|---|---|---|
| `"*": deny` as only/last rule | **NO** — tool disabled | Model cannot use tool at all |
| `"*": deny` FIRST, then allows after | YES | Default deny, specific patterns whitelisted |
| Only allow patterns listed (no deny) | YES | Tool enabled, only those patterns work |
| Not mentioned at all | YES (default) | Tool fully available |

## How Task Dispatch Works

1. Primary agent has `task: "subagent-name": allow` in permissions
2. OpenCode exposes a `task` tool to the model
3. Model calls the task tool with the agent name and a message
4. OpenCode spawns the subagent with its own system prompt + skill context
5. Subagent executes, returns result to primary agent
6. Primary agent sees the result and continues

**The model must use the task tool call** — writing `@agent-name` as text does nothing.
When the task tool is properly enabled, the model learns to use it from the tool description.

## How Skills Work

- Skills are context/knowledge loaded into the current agent's session
- An agent with `skill: "foo": allow` can load `.opencode/skills/foo/SKILL.md`
- Skills are NOT separate agents — they're injected context
- The `→ Skill "name"` output in the TUI means the skill was loaded into context
- Sub-files in the skill directory can be read by the agent when instructed

## Agent Modes

| Mode | Behavior |
|---|---|
| `primary` | Shown in `/agents`, user interacts directly |
| `subagent` | Dispatched via task tool, not directly user-facing |

`hidden: true` hides from `/agents` list but agent is still dispatchable.

## Tools Available to Agents

From `opencode debug agent <name>`:

| Tool | Purpose |
|---|---|
| `bash` | Run shell commands |
| `read` | Read file contents |
| `edit` | Edit/create files |
| `write` | Write new files |
| `glob` | Find files by pattern |
| `grep` | Search file contents |
| `task` | Dispatch to subagent |
| `skill` | Load a skill into context |
| `webfetch` | Fetch URL content |
| `todowrite` | Write TODO items |
| `question` | Ask user a question |

## Debugging

```bash
opencode agent list              # show all registered agents + permissions
opencode debug agent <name>      # show full agent config including tool availability
opencode debug skill             # list all available skills
opencode debug config            # show resolved configuration
```

## Common Mistakes

1. **Task dispatch doesn't work** → Check for `"*": deny` in task permissions
2. **Model writes @agent as text instead of dispatching** → Task tool is disabled (see above)
3. **Model can't edit files** → `edit: "*": deny` or bare `edit: deny` kills the tool
4. **Model ignores agent.md instructions** → AGENTS.md (project-level) may override; add explicit "IGNORE AGENTS.md" in agent.md
5. **Skill loaded but agent doesn't follow it** → Skill is delay-loaded; put critical instructions in agent.md directly
6. **Subagent does everything itself instead of staying in lane** → Add clear BOUNDARIES section with stop conditions in agent.md

## Recommended Orchestrator Pattern

```yaml
---
description: Orchestrator that dispatches work
mode: primary
permission:
  edit:
    "PLAN.md": allow
    "MEMORY.md": allow
  bash:
    "mulle-sde view*": allow
    "mulle-sde list*": allow
    "cat *": allow
  task:
    "builder": allow
    "tester": allow
    "debugger": allow
---
```

Key points:
- No `"*": deny` on task (would kill dispatch)
- Bash restricted to read-only commands
- Edit restricted to planning files
- All critical instructions in agent.md (not in SKILL.md which is delay-loaded)

---

## mulle-opencode plugin (complements the agents/skills)

This extension also installs `.opencode/plugin/mulle-opencode/`, an opencode
plugin that **complements** the role agents and skills above (it does not
replace them). It is registered from the root `opencode.json` as:

```json
{ "plugin": ["./.opencode/plugin/mulle-opencode"] }
```

(Note: the extension installs `opencode.json` at the **project root**, so the
path is relative to the project root — `./.opencode/plugin/mulle-opencode` — not
relative to `.opencode/`.)

What the plugin adds, on top of the permission-based agent lanes:

- **`mulle_api`, `mulle_code`, `mulle_howto` tools** — structured wrappers over
  `mulle-sde api|code|howto`. These are plain tools, not `bash` commands, so they
  remain available even for agents whose `bash` is restricted (e.g. orchestrator,
  planner), and are the intended route for API/howto lookup.
- **A `grep` description hint** — suggests the mulle-sde tools for codebase
  questions, without removing `grep`/`glob` (they stay fine for everyday files).
- **A system rule** — DISCOVERY → `mulle_api`, EXISTING SOURCE → `mulle_code`,
  CONVENTIONS → `mulle_howto`.
- **A build-staleness reminder** (`tool.execute.after`) — only when the project
  actually has a `test/` directory. A bare build command (`mulle-sde
  craft|build|clean`, `make`, `ctest`, `cmake`) appends a short note to read the
  `testing` howto and restates the key rule: the `test/` dir is its own isolated
  mulle-sde project — use `mulle-sde test craft`/`test run`/`retest`, not bare
  `mulle-sde craft`. Commands that already use `mulle-sde test`/`retest` and
  plain `mulle-sde run` do not trigger the note. Projects without a `test/`
  directory get neither the system staleness rule nor the reminder.

Disable individual pieces via `MULLE_OPENCODE_DISABLE` (comma-separated):
`system, staleness, stalehook, grepdesc, tool`.

Result of an install test on a fresh `mulle-sde init` project: agents, skills,
plugin and config all land; opencode exposes `mulle_api, mulle_code,
mulle_howto`; on a "is the build up to date?" task the agent read the testing
howto, used `mulle-sde test craft`/`retest`, and finished `UPTODATE`.

### Hand-rolled test redirect

The same `tool.execute.after` hook also notices when the agent starts **writing
its own ad-hoc test harness** instead of using the project test framework:

- a `write`/`edit` of a `.c/.m/.cpp` file to `/tmp` (or any temp dir) outside the
  project, or a test-named source file outside `test/`; or
- a shell command that invokes `mulle-sde`'s compiler directly
  (`mulle-clang`/`gcc`/`$CC ... -o ...`) instead of `mulle-sde test`.

It then appends a note telling the agent to use the real workflow instead:

```
mulle-sde test init            # once, if test/ does not exist
mulle-sde add test/Foo/01_x.m  # add a test under test/
mulle-sde test craft           # build the isolated test project
mulle-sde test run test/...    # run, compare against .stdout golden files
```

Observed effect (deepseek-v4.1-flash-1017, `mulle-foundation/objc-developer`
library): without it the agent wrote `/tmp/opencode/reverse_test.m` and compiled
it by hand. With it, the agent ran `mulle-sde test init`, wrote
`test/20-string-helper/reversed.m` + `reversed.stdout`, then `mulle-sde test
craft` / `test run` and compared `.tmp.stdout` against the golden file - the
intended path, no throwaway harness.
