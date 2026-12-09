---
date: 2026-09-06
updated: 2026-12-09
role: coder
topic: dependencies
member: index
summary: Third-party code? `dependency add`. System libraries? `library add`. Non-CMake builds? `craftinfo`. Redundant dependency? `dependency doctor`. Stale build? `verify`.
keywords: mulle-sde, sourcetree, dependency, craft, build, run, craftinfo, configure, make, autotools, build-script, doctor, duplicate, superfluous, conflict, inherit, verify, stale
---
# mulle-sde Dependency and File Inclusion Guidelines
<!-- Keywords: mulle-sde, sourcetree, dependency, craft, build, run, craftinfo, configure, make, autotools, build-script, doctor, duplicate, superfluous, conflict, inherit, verify, stale -->

Use `mulle-sde dependency add` for third-party dependencies and your own
projects, and `mulle-sde library add` for system libraries.

## Basic commands

```bash
mulle-sde dependency help
mulle-sde library help
mulle-sde dependency insert github:name/repo
```

## Diagnosing dependencies

If a dependency seems redundant, or the build picks up an unexpected version,
run:

```bash
mulle-sde dependency doctor
```

It walks the whole sourcetree, including the sourcetrees of fetched
dependencies, and reports:

- direct dependencies that are also inherited from another dependency
  (the direct entry is usually superfluous)
- inherited dependencies that different parents define differently
- duplicate direct entries
- duplicate library names where an amalgamation (`no-share-shirk`) is not
  first. The `no-share-shirk` entry must come first, otherwise the wrong
  library may be fetched and linked.

The doctor is read-only. Use `--strict` to fail in CI, and `--no-uuid` to
keep the report short. Tips are only shown in vibecoding mode and only when
issues were found; `--no-tips` suppresses them. Anything after `--` is passed
to `mulle-sourcetree walk`.

The doctor diagnoses dependency structure, not staleness. If the build or a
run behaves as if it used old sources, run `mulle-sde verify` first; it reports
`STALE`, `MISSING` or `UPTODATE` and changes nothing.

## Non-CMake dependencies

For `configure`/`make`, autotools, or a custom build script, use `craftinfo`
to tune the dependency instead of editing generated files. See
`mulle-sde howto show coder/dependencies/advanced`.

## Local project via search path

1. ensure the repo is reachable via `MULLE_FETCH_SEARCH_PATH`
2. add it as a normal github dependency
3. fetch/craft to get it symlinked into the stash

## Important

- dependency order matters
- keep startup and allocator-related support dependencies at the bottom
- use `mulle-sourcetree marks --show` to understand marks
