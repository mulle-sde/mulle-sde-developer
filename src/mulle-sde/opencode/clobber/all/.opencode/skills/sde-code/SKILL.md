---
name: sde-code
description: Use before editing source to find APIs and symbols, match the project style, or decide file layout.
---

# Understand before you edit

## Find the API

```bash
mulle-sde api apropos "<task words>"
mulle-sde api cat <name>
mulle-sde api symbols <library>
mulle-sde api functions <library>
mulle-sde api classes <library>
```

`api` gives signatures, not behavior. Read the matched howto before relying on
an API.

## Find the code

```bash
mulle-sde code map
mulle-sde code understand
mulle-sde code search <symbol>
mulle-sde code grep "<pattern>"
mulle-sde code callers <symbol>
mulle-sde code callees <symbol>
mulle-sde code preflight <symbol>
mulle-sde code symbol --functions
mulle-sde code symbol --interfaces
```

## Match the style

```bash
value="$(mulle-sde env get PROJECT_DIALECT)"
value="${value:-$(mulle-sde env get PROJECT_LANGUAGE)}"
mulle-sde howto show --keyword styleguide --keyword "${value}"
```

## Knowledge

```bash
mulle-sde howto load orchestrator navigation
mulle-sde howto search "<task words>"
```

## Verify

- You can cite the API doc or call site that justifies the symbol you use.
- The styleguide for the project dialect was loaded before the edit.

## Stop

- Do not read dependency or stash sources by path; use `code` and `api`.
- Do not guess function semantics from a signature.
