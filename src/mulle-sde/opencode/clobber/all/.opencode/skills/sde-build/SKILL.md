---
name: sde-build
description: Use when building, when a build fails, or when build output may be stale.
---

# Build and check

```bash
mulle-sde view
mulle-sde check                 # fast syntax/type check, no link
mulle-sde check --clean         # after a suspicious or stale build
```

Only `craft` when you need a linked product or tests:

```bash
mulle-sde craft
mulle-sde run                   # executables only
mulle-sde log                   # read the last craft output; do not re-craft to re-read it
```

When vibecoding is on and `test/` exists, bare `mulle-sde craft` and
`mulle-sde log` are disabled. Use the test project workflow instead of toggling
vibecoding off: `mulle-sde test craft` and `mulle-sde test log`.

Run `mulle-sde` commands serially. Parallel invocations contend on the
project's `.mulle-env-env.lock` and waste time waiting.

## Stale or confusing results

```bash
mulle-sde clean tidy
mulle-sde reflect               # after adding, removing, or renaming sources
mulle-sde recraft
```

## Inspect the build

```bash
mulle-sde craftinfo
mulle-sde craftstatus
mulle-sde craftorder
```

## Knowledge

```bash
mulle-sde howto load coder build-system
mulle-sde howto search "build craft clean"
```

## Verify

- `mulle-sde check` exits 0.
- `mulle-sde log` has no warnings from `src/`. Dependency warnings are not yours.
- `mulle-sde run` produced the expected behavior for the changed path.

## Stop

- No CMake edits, no manual compiler invocations, no `VARIABLE=value` prefixes.
- The `test/` tree is a separate project: use `sde-test`, not `mulle-sde craft`.
- Do not toggle vibecoding off to bypass a build restriction.
- Still failing after 3 attempts, or the failure is upstream: report and stop.
