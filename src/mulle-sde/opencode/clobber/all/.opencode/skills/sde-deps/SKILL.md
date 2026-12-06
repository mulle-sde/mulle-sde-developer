---
name: sde-deps
description: Use when adding, removing, or updating a dependency or system library, or when a header or symbol fails to resolve or propagate.
---

# Dependencies and libraries

## Inspect

```bash
mulle-sde dependency list
mulle-sde dependency find library <name>
mulle-sde dependency find api <name>
mulle-sde dependency find symbol <name>
```

## Add

```bash
mulle-sde dependency add github:user/repo      # third party / own projects
mulle-sde library add pthread                  # OS libraries
mulle-sde library add zlib
mulle-sde library set zlib aliases z           # link as -lz
```

`.mulle/etc/sourcetree/config` is the source of truth. Never edit generated
`cmake/reflect/_Libraries.cmake` or `src/reflect/*include.h`.

A library is public/transitive by default: consumers inherit its header and
link flag.

## Non-standard build (craftinfo)

Don't patch `dependency/`, `stash/`, or `kitchen/`.

```bash
mulle-sde dependency source-dir <dep>
mulle-sde dependency craftinfo --global script <dep>
mulle-sde environment set MULLE_SDE_ALLOW_BUILD_SCRIPT YES
mulle-sde clean craftinfos && mulle-sde craft
```

Edit `craftinfo/<dep>-craftinfo/bin/<dep>-build`: fill `build_main` and
`install_main` (`${PREFIX}` is available in the install stage). If you use
`--build-cmd`, pass or export `${PREFIX}` yourself.

Name mismatch:

```bash
mulle-sde dependency set <dep> aliases <linkname>
mulle-sde dependency set <dep> include <header.h>
```

## Link propagation

```bash
mulle-sde link-args
mulle-sde test link-args        # expect -l<name>; test/ inherits main's libs
```

## Remove / update

```bash
mulle-sde dependency remove <name>
mulle-sde dependency fetch
mulle-sde update
mulle-sde upgrade
```

## Done

- `dependency list` / `library list` show the entry.
- `craft` resolves includes and links.
- For a consumer, `test link-args` shows `-l<name>`.

## Stop

- No copying or patching `dependency/`, `stash/`, `kitchen/`.
- No guessing a CMake `target_link_libraries` fix.
- Can't verify `test/` inheritance? Say so; don't infer it.
