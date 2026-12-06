---
name: sde-test
description: Use when adding, running, or fixing tests, updating golden files, or measuring coverage.
---

# Tests (isolated test/ project)

`test/` is its own project. Never build tests with bare `craft`.

> Game prototype? No `test/` project. Use `--replay` and headless `--selftest`.

```bash
mulle-sde test init             # once, if test/ does not exist
mulle-sde test craft
mulle-sde test run
mulle-sde test run test/10-first
mulle-sde test rerun            # failed/new only
mulle-sde retest                # tidy + refetch + craft + run
mulle-sde test status
mulle-sde test link-args
mulle-sde test log
```

Options go before the command:

```bash
mulle-sde test --valgrind run
mulle-sde test --sanitize-address run
mulle-sde test --gdb run
mulle-sde test coverage --mulle cov.html
```

## Goldens

`.tmp.stdout`/`.tmp.stderr` vs `.stdout`/`.stderr`. Read both. Never rewrite a
golden to hide a regression.

## Vibecoding

With `test/` present, bare `craft`/`log` are disabled: use
`mulle-sde test craft` / `test log`. Run mulle-sde serially.

## Done

- `mulle-sde test run` exits 0.
- New behavior has a test you can name.

## Stop

- No bare `craft`, no direct `mulle-test`.
- No golden rewrite, skip, or bypass to make it green.
- 3 failures: report the test and its output.
