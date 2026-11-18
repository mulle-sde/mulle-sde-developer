---
name: sde-howto
description: Use when you are unsure what mulle-sde knows, which command to use, or where a convention is documented.
---

# Query the mulle-sde knowledge base

Run these commands. Never answer project conventions from memory, and never
read `.mulle/share/howto/**` or `~/.mulle/etc/howto/**` directly.

## 1. Discover the vocabulary

```bash
mulle-sde howto roles                 # role buckets
mulle-sde howto topics <role>         # topics inside one role
mulle-sde howto keywords              # every keyword in the store
```

Common roles: `coder`, `verifier`, `debugger`, `orchestrator`, `reviewer`.

## 2. Find a topic

```bash
mulle-sde howto search "objc styleguide"   # every token must match
mulle-sde howto apropos "<question>"       # fuzzy, question shaped
mulle-sde howto grep "<pattern>"           # raw text with local context
```

Canonical tokens: `objc` (not `objective-c`), `cpp` (not `c++`, `cxx`, `cc`).
Use lowercase.

## 3. Read it

```bash
mulle-sde howto load <role> <topic>              # whole bundle, stable order
mulle-sde howto show <role>/<topic>              # index member
mulle-sde howto show <role>/<topic>/<member>     # one member
mulle-sde howto show --keyword styleguide --keyword objc
```

Prefer `load` when you need the whole topic, `show` when you need one member.
Topic-only names work when unique: `mulle-sde howto show gdb-stacktrace`.
Test runtime notes are subscribed as the `test` brain.
Dependency howtos are synchronized automatically when the sourcetree changed.
If a topic exists in more than one brain, qualify it:
`mulle-sde howto show <brain>/<role>/<topic>`.
Language variants use a topic prefix: `coder/objc-file-organization`.

## 4. Report

Quote the ID you loaded, for example `coder/file-organization @ 2026-09-06`.

## Stop

- No match after `search` and `apropos`: report the exact query and stop.
- Never invent a convention the store does not state.
- Do not read framework implementation source (`mulle-sde`, `mulle-sourcetree`,
  `mulle-test`, `mulle-bashfunctions`, `mulle-craft`) or `~/.mulle` internals to
  answer a usage question. If the store does not answer, report uncertainty.
- Do not call `mulle-sde howto ask` from inside an agent session; it starts
  another mulle-ai dialog request.
