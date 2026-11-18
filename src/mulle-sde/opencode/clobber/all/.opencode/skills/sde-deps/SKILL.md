---
name: sde-deps
description: Use when adding, removing, or updating a dependency or system library, or when a header or symbol fails to resolve or propagate.
---

# Manage dependencies and system libraries

## Inspect

```bash
mulle-sde dependency list
mulle-sde dependency find library <name>
mulle-sde dependency find api <name>
```

## Add

```bash
mulle-sde dependency add github:user/repo      # third party or own projects
mulle-sde library add pthread                  # OS second-party libraries
```

The library name is not always the linker name. Add the OS library, then set
its alias when generated CMake searches for the wrong name:

```bash
mulle-sde library add zlib
mulle-sde library set zlib aliases z           # link with -lz
mulle-sde library list
mulle-sde library get zlib aliases
```

`.mulle/etc/sourcetree/config` is the source of truth. Generated state is in
`cmake/reflect/_Libraries.cmake` and `src/reflect/*include.h`; do not edit those.

A library is public/transitive by default: the generated public include gets
the header and consumers inherit the link flag. Keep an implementation-only
library private with the documented mark, not by editing generated files.

## Adapt a non-standard build

When `mulle-make` cannot detect the build system, write a `craftinfo` build
script. Do not patch `dependency/`, `stash/`, or `kitchen/`.

```bash
mulle-sde dependency source-dir <dep>
mulle-sde dependency craftinfo --global script <dep>
mulle-sde environment set MULLE_SDE_ALLOW_BUILD_SCRIPT YES
```

Edit `craftinfo/<dep>-craftinfo/bin/<dep>-build` and fill `build_main` and
`install_main`. The wrapper runs in the dependency source root; `${PREFIX}` is
available in the wrapper's install stage. If you use `--build-cmd` instead of
editing the wrapper, pass `${PREFIX}` as an argument or export it, because the
command runs in a separate process.

Pick up wrapper edits with the targeted clean, then recraft:

```bash
mulle-sde clean craftinfos
mulle-sde craft
```

If the library or header name differs from the dependency address:

```bash
mulle-sde dependency set <dep> aliases <linkname>
mulle-sde dependency set <dep> include <header.h>
```

Verify with `dependency craftinfo list <dep>`, `link-args`, and a consumer
built by the coder. See `mulle-sde howto show coder/dependencies/advanced`.

## Link and test propagation

```bash
mulle-sde link-args              # main project link line
mulle-sde test init              # only if test/ does not exist
mulle-sde test link-args         # test project link line; expect -l<name>
```

The isolated test project inherits the main project's linked libraries through
its dependency on the main project. Verify this with `mulle-sde test link-args`
after `test/` exists. If `test/` does not exist yet, say the inheritance cannot
be verified until it is initialized; do not infer it from framework source.

## Change or remove

```bash
mulle-sde dependency set <name> <key> <value>
mulle-sde dependency config <name> <value>
mulle-sde dependency remove <name>
mulle-sde dependency fetch                     # same as `mulle-sde fetch`
mulle-sde update
mulle-sde upgrade
```

## When a header, symbol, or link is missing

```bash
mulle-sde dependency find symbol <name>
mulle-sde howto load coder dependencies
mulle-sde howto show coder/dependencies/troubleshooting
mulle-sde howto show coder/dependencies/advanced
mulle-sde howto search "dependency transitive missing link"
mulle-sde howto search "craftinfo configure make"
mulle-sde howto search "objc dependency"
```

## Verify

- `mulle-sde dependency list` shows the expected entry.
- `mulle-sde library list` shows the OS library and its aliases.
- `mulle-sde view` reports the library under `Library`.
- `mulle-sde craft` resolves includes and links.
- For a test consumer, `mulle-sde test link-args` shows the expected `-l<name>`.
- For an adapted dependency, `mulle-sde dependency craftinfo list <dep>` shows `BUILD_SCRIPT`.

## Stop

- Do not copy or patch sources in `dependency/`, `stash/`, or `kitchen/`.
- Do not put the build script under `src/`; edit the generated `craftinfo` wrapper.
- Do not guess a CMake `target_link_libraries` fix.
