---
name: sde-test
description: Use when adding, running, or fixing tests, updating golden files, or measuring coverage.
---

# Test with the isolated test project

`test/` is its own mulle-sde project. Never build tests with plain `craft`.

> **Game prototypes:** do not create a `test/` project. Use the template's
> `--replay` and headless `--selftest` instead. This skill is for normal
> libraries and executables, or when the user explicitly asks for a test
> project.

```bash
mulle-sde test init             # once, if test/ does not exist
mulle-sde test craft
mulle-sde test run
mulle-sde test run test/10-first
mulle-sde test rerun            # failed and new tests only
mulle-sde retest                # tidy, refetch, craft, run (expensive)
```

Test paths are relative to the main project root and include `test/`.
If `test/` already exists, do not re-init it; inspect and verify it instead.

Useful diagnostics before guessing:

```bash
mulle-sde test status
mulle-sde test link-args        # include/link flags the test harness will use
mulle-sde test log              # build log while vibecoding + test/ disables `mulle-sde log`
```

Options go before the command:

```bash
mulle-sde test --valgrind run
mulle-sde test --sanitize-address run
mulle-sde test --gdb run
mulle-sde test coverage --mulle cov.html
```

## Goldens

Tests compare `.tmp.stdout` / `.tmp.stderr` against `.stdout` / `.stderr`.
Read the tmp file and the golden. Never rewrite an expected file to hide a
regression.

## Knowledge

```bash
mulle-sde howto load verifier testing
mulle-sde howto show verifier/testing/quirks
mulle-sde howto search "test golden retest"
# test runtime notes, subscribed as the `test` brain:
mulle-sde howto show test-with-cmake
mulle-sde howto show test-with-cflags
```

## Vibecoding mode

When vibecoding is on and `test/` exists, bare `mulle-sde craft` and
`mulle-sde log` are disabled. Use `mulle-sde test craft` and
`mulle-sde test log`. Do not toggle vibecoding off just to run a plain craft.

Run `mulle-sde` commands serially; parallel invocations contend on the
project's `.mulle-env-env.lock`.

## Verify

- `mulle-sde test run` exits 0.
- Changed behavior is covered by a test you can name.

## Stop

- No `mulle-sde craft` for test work, no direct `mulle-test` calls.
- No golden rewrite, bypass flag, or skipped path to make a test green.
- No toggling vibecoding off to bypass the test workflow.
- Still failing after 3 attempts: report the failing test and its output.
