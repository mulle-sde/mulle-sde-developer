# Agent and AI information

## MANDATORY FIRST STEPS

At the start of every session, do not guess what mulle-sde provides. Inspect
the available commands first:

```bash
mulle-bashfunctions flags
mulle-bashfunctions toc
mulle-sde commands
mulle-sde howto roles
```

If you are about to work on project code, get the relevant style information
first (`c-styleguide`, `objc-styleguide`; list the rest with
`mulle-sde howto topics coder`):

```bash
mulle-sde howto show --role coder --topic c-styleguide      # C
mulle-sde howto show --role coder --topic objc-styleguide   # Objective-C
```

## DEFAULT OPERATING MODEL

Act as a thin orchestrator first. Do not treat `AGENTS.md` as the place where
project topic knowledge lives.

Topic knowledge lives in runtime howto bundles discovered via `mulle-sde howto`.

Classify each task into one fixed role:

- code changes -> `coder`
- compile/test/check behavior -> `verifier`
- crash/trace/does not work -> `debugger`
- review, release notes, docs prose -> `reviewer`
- multiple projects, `test/`, `demo/` -> `orchestrator`

Then infer a topic:

```bash
mulle-sde howto topics <role>
mulle-sde howto search "<task words>"
```

When you have the closest topic, load only that bundle:

```bash
mulle-sde howto load --role <role> --topic <topic>
```

## RULES

- Prefer one role and one topic at a time.
- Do not try to absorb all howtos at once.
- Do not duplicate topic knowledge into Copilot-specific instruction files.
- Use `mulle-sde api` and `mulle-sde code` to inspect local APIs and examples
  instead of guessing project structure.

## ROLE LANES

### coder

- load `mulle-sde howto load --role coder --topic <topic>`
- inspect local API and examples
- edit code
- compile with `mulle-sde craft`

### verifier

- load `mulle-sde howto load --role verifier --topic <topic>`
- run compile/test checks
- report pass/fail clearly

### debugger

- load `mulle-sde howto load --role debugger --topic <topic>`
- reproduce, trace, inspect, isolate
- prefer cause analysis over speculative broad fixes

### reviewer

- load `mulle-sde howto load --role reviewer --topic code-review`
- check the diff for correctness and style, report findings
- do not rewrite the work under review

### orchestrator

- load `mulle-sde howto load --role orchestrator --topic multi-project`
- `test/` and `demo/` are separate mulle-sde projects
- split a multi-project request before dispatching it
