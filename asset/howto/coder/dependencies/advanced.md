---
date: 2026-09-06
updated: 2026-12-09
role: coder
topic: dependencies
member: advanced
summary: Use `ADDICTION_DIR` for preinstalled headers/libraries, and `craftinfo` for configure/make and custom build scripts.
keywords: mulle-sde, dependency, addiction, tarball, archive, preload, craft, craftinfo, configure, make, autotools, build-script, CONFIGUREFLAGS, AUTORECONF
---
# mulle-sde Advanced Dependency Management
<!-- Keywords: mulle-sde, dependency, addiction, tarball, archive, preload, craft, craftinfo, configure, make, autotools, build-script, CONFIGUREFLAGS, AUTORECONF -->

## Tarball preload

```bash
export DEPENDENCY_TARBALLS="/path/to/library.tar.gz:/path/to/another.tgz"
mulle-sde craft
```

## Addictions

Use `ADDICTION_DIR` for external preinstalled headers/libraries that should be
searched but not built by mulle-craft.

## Search path priority

1. dependency folder
2. addiction folder

Dependencies override addictions when both provide the same file.

## craftinfo for configure/make and custom builds

`craftinfo` stores per-dependency build settings as a local subproject
(`craftinfo/<name>-craftinfo`) and registers it in the sourcetree. Use it when
the dependency uses `configure`/`make`, autotools, or a build system that
`mulle-make` cannot infer.

In the examples, `<dep>` is the dependency name or address shown by
`mulle-sde dependency list`; the angle brackets are placeholders, not shell
syntax.

### Tune configure options

```bash
mulle-sde dependency craftinfo --global \
   set <dep> CONFIGUREFLAGS "--disable-shared --enable-static"
```

Use `--os <name>` for one platform and `--global` for all platforms. The
command creates the craftinfo if it does not exist yet.

The definition keys are the same ones shown by `mulle-make definition show`.
The relevant ones are `CONFIGUREFLAGS`, `AUTORECONF`, `AUTORECONFFLAGS`,
`MAKE`, `MAKETARGET`, and `BUILD_SCRIPT`.

For a repository without a generated `configure` script, `mulle-make` can run
`autoreconf`/`autogen.sh` automatically. If it does not, set the autotools
definitions (see `mulle-make definition help`) before crafting.

### Replace the build with a script

When the dependency escapes `configure`/`make` detection, generate a wrapper
with build/install/clean stages:

```bash
mulle-sde dependency craftinfo --global script \
   --build-cmd './configure --prefix="${PREFIX}" && make' \
   --install-cmd 'make install' \
   --clean-cmd 'make clean' \
   <dep>
mulle-sde environment set MULLE_SDE_ALLOW_BUILD_SCRIPT YES
```

Put `--build-cmd`, `--install-cmd`, and `--clean-cmd` before `<dep>`; options
after the dependency are rejected.

For a build that needs more than those three commands, generate the wrapper
without `--build-cmd` and edit it:

```bash
mulle-sde dependency craftinfo --global script <dep>
```

Edit `craftinfo/<dep>-craftinfo/bin/<dep>-build`:

- `build_main` builds in the dependency source root.
- `install_main` installs headers and libraries into `${PREFIX}`.
- `clean_main` removes build products if needed.

Pick up wrapper edits with the targeted clean, then recraft:

```bash
mulle-sde clean craftinfos
mulle-sde craft
```

`mulle-sde clean <dep>` only cleans the dependency; it does not reinstall the
craftinfo wrapper. Use `clean craftinfos` after editing the wrapper.

The `craftinfo` command suggests `mulle-sde clean all`; use `clean craftinfos`
unless other state is also stale. If you use `--build-cmd`, the command runs
in a separate process, so pass `${PREFIX}` as an argument or export it; a bare
`./build.sh` does not inherit the wrapper's local `PREFIX`.

Prefer the generated `craftinfo script` wrapper over a hand-written script.
Use `craftinfo create` only for an empty craftinfo and `craftinfo remove` to
discard it.

### Inspect and refresh

```bash
mulle-sde dependency craftinfo list <dep>
mulle-sde dependency craftinfo --global get <dep> CONFIGUREFLAGS
mulle-sde dependency craftinfo show          # published craftinfos, if any
```

If the dependency was already built before the craftinfo existed, recraft it
(`mulle-sde recraft`, or run the clean command the tool reports).

### Linker or header name mismatch

If the artifact is `lib<name>.a` but the linker or header name differs, set the
dependency's `aliases` and `include` instead of editing generated files. Pass
the header filename without angle brackets:

```bash
mulle-sde dependency set <dep> aliases <linkname>
mulle-sde dependency set <dep> include libfoo.h
```

Verify the alias with `mulle-sde link-args` and a consumer. `dependency find
library` and `find api` take actual filenames (`libfoo.a`, `foo.h`), not the
alias or include name; `find symbol` is a quick hack.

Pin a reproducible source archive with:

```bash
mulle-sde dependency add --github <owner> --tag <version> <name>
```

Express build changes through `craftinfo` or the sourcetree. Do not patch
`stash/`, `dependency/`, or `kitchen/`.

## Debug dependency issues

If a build or run behaves as if it used old sources, check for staleness before
cleaning or rebuilding. `mulle-sde verify` compares the built product with the
project's sources and reports `STALE`, `MISSING` or `UPTODATE` without changing
anything:

```bash
mulle-sde verify
```

For a dependency that is fetched, defined or ordered unexpectedly, run
`mulle-sde dependency doctor`. It walks the sourcetrees of fetched dependencies
too. Read the craft log with `mulle-sde log` instead of inspecting `dependency/`,
`stash/` or `kitchen/`.

For CMake find problems:

```bash
mulle-sde -DCMAKE_DEBUG_FLAGS=--debug-find recraft -v
```
