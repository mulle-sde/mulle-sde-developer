---
date: 2026-09-06
updated: 2026-12-09
role: verifier
topic: testing
member: quirks
summary: Testing quirks: isolated test project, stale state and retest, direct mulle-test use, and why CC/CFLAGS overrides are ignored.
keywords: test, quirks, golden, output, timeout, nondeterministic
---
<!-- Keywords: test, quirks, golden, output, timeout, nondeterministic -->

# Testing quirks

- If a build, run, or test result looks stale, run `mulle-sde verify` (main
  project) or `mulle-sde test verify` (test environment) first. They compare
  mtimes and report `STALE`, `MISSING` or `UPTODATE` without changing anything.
  Only then decide whether to recraft or retest.

- mulle-sde cannot see that a dependency's sources or headers changed.
  After edits to dependencies run `mulle-sde recraft` (main project, demo) or
  `mulle-sde retest` (test project) before trusting a build, a run, or a new
  header/symbol. Assuming a dependency edit appears by itself is the number one
  time waster.

- The `test/` directory is its own mulle-sde project. Top-level `mulle-sde craft`
  works on the main project, it does not appear in the test state. Use `mulle-sde
  test craft`.

- If dependency state or generated test env looks stale, start with:

```bash
mulle-sde retest
```

- Do not run `mulle-test` directly when working inside a mulle-sde project. Use
  `mulle-sde test ...` so the test environment, paths, and wrappers stay correct.

- `CC=tcc mulle-sde test ...` does **not** change the compiler. mulle-sde
  rebuilds its environment and drops inherited variables. Use
  `mulle-sde -DCC=tcc test ...` or `mulle-sde test craft --cc tcc`, then rebuild
  with `mulle-sde test clean all` so cmake picks the new compiler up.

- Do not run test executables directly. They may be stale and they bypass the
  managed test environment.

- Avoid wrapping `mulle-sde test run` with external `timeout`; prefer
  `mulle-sde test run --timeout ...`.

- Keep test output deterministic. Do not print pointer addresses, timestamps, or
  unordered collection dumps if the result will be compared against `.stdout`.

- Coverage runs instrument the build. Run `mulle-sde test clean tidy` before going
  back to plain `mulle-sde test run`.
