---
name: sde-build
description: Use when building, when a build fails, or when build output may be stale.
---

# Build and check

`check` first; `craft` only when you need a linked product or tests.

```bash
mulle-sde check                 # syntax/type, no link
mulle-sde check --clean         # after a suspicious or stale build
mulle-sde craft
mulle-sde log                   # read the last run; never re-craft to re-read
mulle-sde view
```

- With vibecoding on and `test/` present, bare `craft`/`log` are disabled: use
  `mulle-sde test craft` / `mulle-sde test log` (see `sde-test`).
- Run `mulle-sde` serially; parallel runs contend on `.mulle-env-env.lock`.

Stale or confusing:

```bash
mulle-sde clean tidy
mulle-sde reflect               # after add/remove/rename
mulle-sde recraft
```

Inspect: `mulle-sde craftinfo`, `craftstatus`, `craftorder`.

## Done

- `mulle-sde check` exits 0.
- `mulle-sde log` has no warnings from `src/`.
- The changed path was run or tested.

## Stop

- No CMake edits, manual compiler calls, or `VARIABLE=value` prefixes.
- Don't toggle vibecoding off to bypass a build restriction.
- Still failing after 3 attempts, or upstream: report and stop.
