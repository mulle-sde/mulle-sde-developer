---
date: 2026-09-06
updated: 2026-12-11
role: orchestrator
topic: navigation
member: index
summary: Find code by what you know. Known symbol: `code symbol --dependencies` (headers, ctags) or `code search` (roam). Unknown: `api grep`/`code grep` and narrow with `head`/`grep`.
keywords: api, code, symbol, lookup, search, grep, ctags, roam, head, navigation
---
# Navigating Codebases with mulle-sde
<!-- Keywords: api, code, symbol, lookup, search, grep, ctags, roam, head, navigation -->

## Pick the tool by what you know

- **Know the symbol name** → `mulle-sde code symbol --dependencies` (installed
  headers via ctags, works after `mulle-sde craft`) or `mulle-sde code search
  <name>` (roam over a local per-dependency cache, created on demand).
- **Don't know the name** → `mulle-sde api grep` / `mulle-sde code grep` and
  narrow the output yourself with `grep` and `head`.
- **Want documentation** → `mulle-sde api list`, `api cat`, and
  `mulle-sde search --api` for keyword search.
- **About to change code** → `code callers`, `code callees`, `code preflight`.

## Output is a stream, not a pager

`api` and `code` print line-oriented output and do not impose result limits.
Use Unix filters instead of asking a command for a `--limit`:

```bash
mulle-sde code symbol --dependencies | grep -i mulle_allocator
mulle-sde code symbol --dependencies --methods --scope MulleAudio | head -20
mulle-sde api grep render | head -20
mulle-sde api functions --grep Fill --library MulleCG
```

A broad query such as `api grep "render|wav|dump"` is a discovery query. It is
expected to match a lot; pipe it through `head` or narrow it with a scope,
library, or a better term.

## Exact symbol lookup (known name)

```bash
mulle-sde code symbol --dependencies | grep -i audioVoiceWithBytes
mulle-sde code symbol --dependencies --methods --scope MulleAudio
mulle-sde code search audioVoiceWithBytes        # roam, local per-dep cache
```

`code symbol` reads the public headers of crafted dependencies with ctags and
shows name, kind, scope, and `file:line`. `code search` is the semantic
counterpart and needs `mulle-roam`; it uses a local per-dependency cache
(creating missing ones on demand) and falls back to a literal grep over
sources if roam is unavailable.

Do not look up a symbol with `api`. `api` is for documentation and for
browsing symbol names across dependencies.

## Browse and discover (unknown name)

```bash
mulle-sde api list
mulle-sde search --api "voice"
mulle-sde api grep voice | head
mulle-sde code grep "createRenderQueue"
mulle-sde code map
```
