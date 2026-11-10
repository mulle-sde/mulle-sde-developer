---
date: 2026-09-06
updated: 2026-09-06
role: orchestrator
topic: navigation
member: index
summary: Quick reference for navigating a codebase with `mulle-sde code` and `mulle-sde api`, plus the recommended lookup workflow.
---
# Navigating Codebases with mulle-sde

## Quick reference

```bash
mulle-sde code doctor
mulle-sde api list
mulle-sde api cat <name>
mulle-sde api apropos "query"
mulle-sde code grep "pattern"
mulle-sde code search <symbol>
mulle-sde code callers <symbol>
mulle-sde code callees <symbol>
mulle-sde code preflight <symbol>
mulle-sde code map
```

## Good workflow

1. start with `api list` and `code map`
2. use `code callers` before refactoring
3. use `code preflight` before modifying important symbols
4. use `api apropos` and `code grep` for usage examples
