---
date: 2026-09-06
updated: 2026-11-20
role: verifier
topic: testing
member: coverage
summary: Measure, configure, and turn uncovered lines into tests with mulle-sde coverage.
keywords: test, coverage, gcov, gcovr, header-only, golden, ai, agent
---
# Improving Test Coverage with mulle-sde
<!-- Keywords: test, coverage, gcov, gcovr, header-only, golden, ai, agent -->

## Quick loop

```bash
mulle-sde test clean all                 # deps without instrumentation
rm -f test/coverage.json                 # clean all does not remove it
mulle-sde test coverage --percent        # clean, craft, run, summarize
mulle-sde test clean all                 # back to plain tests afterwards
```

`mulle-sde test coverage --show` skips clean/craft/run and re-renders from
existing `.gcda` files. It is instant, so use it while tuning report options.
With `--json`, an existing `test/coverage.json` short-circuits everything: it is
just reprinted. Delete it to force a fresh report.

## Configure gcovr

gcovr options are read from `.gcovr-options` in the **test** directory
(`test/.gcovr-options`), not the project root: mulle-test changes into `test/`
first. One option per line, `#` comments allowed.

They are appended after mulle-test's own `--gcov-executable`,
`--object-directory` and `--root`, so a later option of the same name wins.

mulle-test picks a matching `gcov-N` from the `.gcno` header. If it cannot find
one, pin it with `--gcov-executable gcov-N`.

## Header-only libraries

A header-only library leaves no `.gcda` in the library's `OBJROOT`, so the
default report is empty (`TOTAL 0 0 --%`). The instrumentation lives in the test
executables that include the header. Point gcovr at a test object directory,
widen the root, and filter to the header:

```
--object-directory NN_topic
--root ..
--filter .*my-library\.h
```

Do not add a second `--object-directory` for a test that links a *different*
copy of the header (a benchmark, say). Its `.gcda` maps the header to another
path and silently skews the report.

## Forked abort tests

Tests that `fork()` and expect the child to `abort()` make gcov write negative
hit counts, which gcovr rejects (`NegativeHits`). Keep the run going with:

```
--gcov-ignore-parse-errors negative_hits.warn_once_per_file
```

The aborted child's lines still do not count, so a few fatal-path lines stay
uncovered; that is expected.

## Turning numbers into tests

Uncovered lines are usually:

- **NULL-safe wrapper early returns** — call the public wrapper with `NULL`.
- **Guard clauses** (`size == 0`, bad alignment, overflow) — feed the invalid
  value and assert `NULL`/abort.
- **Fatal paths** — fork a child and check it dies with `SIGABRT`.

Keep every new test deterministic and give it a `.stdout` golden.

## Write and golden tests

Place tests in `test/NN_topic/file.m`, use `mulle_printf`, and keep output
deterministic.

```bash
mulle-sde test run --rerun --golden-stdout /absolute/path/to/test/file.m
```

Always use absolute paths.
