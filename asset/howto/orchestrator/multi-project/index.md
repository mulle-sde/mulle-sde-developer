---
date: 2026-09-06
updated: 2026-11-17
role: orchestrator
topic: multi-project
member: index
summary: `test/` and `demo/` are separate mulle-sde projects; `demo/` is standalone, not a subproject.
keywords: mulle-sde, dependency, multi-project, multiple, projects, cache, demo, standalone, subproject, amalgamation, constituent, reamalgamate, recraft, propagation, stale, github, symlink
---
# Working with multiple mulle projects
<!-- Keywords: mulle-sde, dependency, multi-project, multiple, projects, cache, demo, standalone, subproject -->

Each project has separate ephemeral directories:

- `stash/`
- `kitchen/`
- `dependency/`

The `test/` directory is its own mulle-sde project with separate caches.

The `demo/` directory is also its own mulle-sde project with separate caches,
but likely will have sources from the main project referenced directly and
does NOT link the main project.

## Standalone demo project

`demo/` is a full mulle-sde project, not a subproject. Create it explicitly:

```bash
mulle-sde init -d demo -m mulle-sde/c-developer executable
```

Add and build its dependencies in its own context:

```bash
mulle-sde -d demo dependency add ...
mulle-sde -d demo dependency craftinfo ...
mulle-sde -d demo craft
mulle-sde -d demo run
```

Do not use `mulle-sde subproject init` for a demo that builds dependencies.
Subproject mode does not give `demo/` its own `dependency/` and `stash/`
directories, so dependency commands and `run` become unreliable.

The main project ignores `demo/` through a generated match entry such as
`.mulle/etc/match/ignore.d/30-subproject--none`, so `mulle-sde craft` does not
build the demo.

Use `mulle-sde -d demo run`, not `mulle-sde -d demo/. run`; the latter resolves
paths incorrectly and can hang or fail. After a demo dependency changes, use
`mulle-sde -d demo recraft`.

## Workflow

It is **assumed** `mulle-sde vibecoding on` has properly run, only then
is the following chart valid:

| Compile            | Changes In           | Command
|--------------------|----------------------|-----------------------------------------
| main               | main project only    | mulle-sde craft
| main               | dependency           | mulle-sde recraft
| test               | main project only    | mulle-sde test craft
| test               | dependency           | mulle-sde test recraft
| test               | test                 | mulle-sde test run
| demo               | main project or demo | mulle-sde -d demo craft
| demo               | dependency           | mulle-sde -d demo recraft
| demo               | main project or demo | mulle-sde -d demo craft


## Amalgamation constituents

An amalgamated library (MulleFoundation, mulle-core, ...) holds a *copy* of
each constituent project's sources under its own `src/<Constituent>/`. Editing
the constituent repo does **not** touch that copy, so a plain `recraft` of the
consuming project rebuilds from the stale copy and your change silently does
not appear. This is the usual fail chain when "I changed X but the consumer
still runs the old X".

### Is this an amalgamation?

Any one of these is a sign, two together is certain:

- **Read-only (`0464`/`0444`) files** you are about to edit, especially under
  `src/<Something>/`. A file that is `-r--r--r--` but owned by you and tracked
  in git is a generated constituent copy. A normal project's own sources are
  writable; an amalgamation's copies are not.
- **`src/<Constituent>/` subdirectories** that each look like a whole separate
  project (own `.mulle/`, own `CMakeLists.txt`, own `reflect/`). A plain
  library has one `src/`; an amalgamation has a `src/` full of projects.
- **Sourcetree nodes whose nodetype/url is `clib:<Umbrella>/<Constituent>`**
  and/or carry **`no-share-shirk`** marks. `clib:` means "copy from the
  constituent project in the local umbrella"; `no-share-shirk` is the mark
  that keeps the amalgamation's copy distinct from the shared library. See
  them with:

  ```bash
  mulle-sourcetree -N -m list          # addresses, nodetype, marks
  grep -r 'clib:' .mulle/etc/sourcetree/config .mulle/share/sourcetree/config
  ```

  If you find `clib:` entries (e.g. `clib:MulleFoundation/MulleObjCOSBaseFoundation@*`)
  you are looking at an amalgamation. If a path is a symlink into a cache
  `stash/` (`.../MulleTerminal-<id>/stash/MulleFoundation`), that is the
  amalgamation as seen by a consumer.

Corollary: if the file you must change is read-only and lives under
`src/<Constituent>/`, **stop** — edit the real constituent repo instead.

The portable fix works bottom-up through the real repos, not through any
hand-edited copy:

1. **Re-amalgamate**: go to the amalgamated repo and recraft it.

   ```bash
   cd <path>/MulleFoundation        # the amalgamation, NOT a constituent
   mulle-sde -f recraft
   ```

   `recraft` refreshes the constituent copies from their source repos and
   rebuilds. (There may be a local `reamalgamate-<Amalgamation>` convenience
   script; it just wraps the same operation. Do not edit `src/<Constituent>/`
   files by hand - they are generated.)

2. **Recraft each amalgamation layer above it**, in dependency order, the
   same way (`mulle-sde -f recraft`), until you reach the library the project
   actually depends on. E.g. member -> `MulleFoundation` -> `MulleFoundationBase`
   -> `Foundation`.

3. **Recraft the consumer, then retest/rebuild it**:

   ```bash
   mulle-sde -f recraft          # main project, picks up the new library
   mulle-sde test recraft        # test project has its own cache
   mulle-sde test run
   mulle-sde -d demo recraft     # demo has its own cache
   ```

### Check it is local, not github

All Mull\* dependencies should resolve to **local** checkouts. Prove it:

```bash
mulle-sde dependency doctor --no-uuid     # conflicting / superfluous deps
mulle-sourcetree -N list                   # every node's marks
```

A `symlink` node resolves to a local path (good). A `tar` node with
a `https://github.com/...` URL in the *resolved* list means that Mull\* code is
being pulled from github - that is a setup mistake, not something to work
around. Third-party leaf libs (zlib, png, expat, ...) are legitimately `tar`.

If the header the consumer sees is stale even after step 3, confirm the
consumer links the node you think it does. The consumer's
`stash/<Amalgamation>` should be a symlink to your local repo; if
`dependency/Debug/include/<Header>` is an old regular file, the library was
never recrafted up the chain.


## Diagnostics

Redirect build output to logs and grep the log files instead of repeatedly
rerunning builds.
