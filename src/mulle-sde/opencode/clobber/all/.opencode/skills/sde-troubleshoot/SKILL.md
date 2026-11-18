---
name: sde-troubleshoot
description: Use when project state looks stale or inconsistent, including stale build, test, CMake, dependency, cache, howto, extension, or environment state, or when files on disk disagree with mulle-sde output.
---

# Troubleshoot stale or inconsistent project state

Use this when the project, not the source logic, is suspect. For an ordinary
compile failure use `sde-build`; for a crash or hang use `sde-debug`; for one
missing dependency use `sde-deps`.

## 1. Cheap diagnostics first

```bash
mulle-sde doctor --all
mulle-sde verify
mulle-sde test verify [env]
mulle-sde treestatus --is-uptodate   # exit 4: sourcetree needs sync
mulle-sde craftstatus
mulle-sde donefile
mulle-sde log
```

Do not clean or edit until one of these names the stale or inconsistent layer.

Quirks:

- `doctor` is an alias for `status`; it reports, it does not repair.
- `verify` compares mtimes only. A flag, platform, or definition change can
  leave it `UPTODATE` even though the product is wrong. Check
  `mulle-sde definition list` after changing flags.
- `donefile` records what mulle-craft considers built. Donefiles are per SDK,
  platform, and configuration; inspect the same triple as the failing build
  with `--sdk`, `--platform`, and `--configuration`.
- `treestatus --is-uptodate` exit 4 means a sync is needed. Use
  `mulle-sde fetch --quick-check` to test and sync cheaply.
- `mulle-sde recheck` is `clean tidy` plus `check`. Use it to reset compile
  state without paying for a link; use a full craft when artifacts matter.
- `MISSING` is sometimes expected for `no-link` or amalgamated constituents.
  Read the per-artifact conclusion before cleaning.
- `test verify` checks test dependency artifacts, not the main project product.

## 2. Log archaeology

Logs are timestamped per run, so do not recraft just to re-read output.

```bash
mulle-sde log                      # step table for the latest run
mulle-sde log <step>               # full output of one step
mulle-sde log warnings
mulle-sde log errors
mulle-sde log diff                 # latest vs previous main-project run
mulle-sde log --run -1             # previous run
mulle-sde log runs                 # available run timestamps
mulle-sde log '*' grep -B3 'error:'   # grep across all dependency logs
```

## 3. Match the symptom

| Symptom | First move | If still wrong |
|---|---|---|
| `verify` says `STALE` | `mulle-sde craft --all` | `mulle-sde clean tidy`, `mulle-sde reflect`, `mulle-sde craft` |
| `verify` says `MISSING` | check the per-artifact conclusion, then `mulle-sde craft --all` | `mulle-sde clean tidy`, `mulle-sde reflect`, `mulle-sde craft` |
| Old behavior survives a clean source change | `mulle-sde check --clean`, then `mulle-sde craft` | `mulle-sde clean tidy`, `mulle-sde reflect`, `mulle-sde craft` |
| Source was added, moved, or renamed but is not built | `mulle-sde list --unmatched-files`, `mulle-sde filename <file>` | fix patternfile/extension, `mulle-sde reflect`, then clean tidy |
| Generated CMake/Makefiles look stale or incomplete | `mulle-sde reflect` | `mulle-sde clean tidy`, then reflect and craft |
| Test results disagree with the main project | `mulle-sde test verify`, then `mulle-sde retest` | inspect `test/` separately with `sde-test` |
| Sourcetree is out of sync | `mulle-sde fetch --quick-check` | `mulle-sde fetch`, `mulle-sde reflect` |
| Dependency order or cached craftorder is stale | `mulle-sde craftorder --uncached` | `mulle-sde clean craftorder` |
| One dependency is stale | `mulle-sde clean <dependency>` | `mulle-sde clean craftorder`, then tidy |
| Archive or git mirror is stale | `mulle-sde clean archive` | `mulle-sde -f clean cache` (archive + mirror) |
| Var or tool cache is stale | `mulle-sde clean varcaches` | `mulle-sde clean tidy` |
| Environment value is wrong | `mulle-sde env list`, `mulle-sde env get --output-eval <KEY>` | `mulle-sde env remove <KEY>` or `mulle-sde env --same-scope set <KEY> ""` |
| Howto is missing or out of date | `mulle-sde howto sync` | `mulle-sde howto refresh` |
| Extension or platform changed | `mulle-sde extension freshen <extension>` or `sde-platform` | `mulle-sde clean tidy`, `mulle-sde reflect`, `mulle-sde craft` |
| Multi-config project builds the wrong backend | `mulle-sde config get`, `mulle-sde config list` | `mulle-sde config set <name>`, `mulle-sde reflect` |
| Several targeted fixes did not help | stop and report the evidence | ask before `mulle-sde clean all` |

Clean quirks:

- Preview destructive cleans with `mulle-sde -n -lx clean <domain>`.
- `mulle-sde clean <dependency>` rebuilds from that node. It does not clean
  subsequent projects, so the build system must react downstream.
- Scope a clean with `--platform`, `--sdk`, and `--configuration`.
- `mulle-sde clean cache` means archive plus mirror. The mirror part needs
  force, so use `mulle-sde -f clean cache`; `mulle-sde clean archive` only
  clears archives.
- `mulle-sde clean varcaches` clears `.mulle/var/<host>/<user>/*/cache` only.
  `mulle-sde clean tidy` includes it.
- `mulle-sde clean all` removes the dependency folder and forces a refetch. Do
  not use it as a first move, and do not use it at all without explicit approval.

## 4. Sourcetree duplicates and dependency order

```bash
mulle-sde dependency list
mulle-sde craftorder --names
mulle-sde craftorder --cached --names
mulle-sde craftorder --print-craftorder-file
mulle-sourcetree list -r -m | grep '^\*'
mulle-sourcetree star-search <node-address>
```

- A leading `*` in `list` means the same node address is defined more than
  once, usually with conflicting marks. It is a warning, not a build error by
  itself.
- `list` reads config files only. If it says "Listing will be complete after
  a sync", sync before trusting the result.
- `star-search` is a hidden command (see `mulle-sourcetree -v help`). It needs
  the exact node address and prints every definition with marks, URL, type,
  and the owning datasource in parentheses.
- Fix the sourcetree that owns the conflicting entry. Do not patch files under
  `stash/`, `dependency/`, or `kitchen/`.
- In craftorder, marks higher in the sourcetree override marks lower down.
  Move the intended definition above the conflicting one, then re-check with
  `mulle-sde craftorder --uncached`.
- Order affects both craftorder and linkorder:

```bash
mulle-sde dependency insert <url>                 # new node at the top
mulle-sde dependency move <name> to top
mulle-sde dependency move <name> to bottom
mulle-sde dependency move <name> before|after <other>
```

- Amalgamations go first/top. An amalgamated node squats the shared name; if
  the normal shared node comes first or is already fetched, sync warns
  "squatted by an amalgamation". Add with
  `mulle-sde dependency insert --amalgamated <url>` or move the amalgamation
  to the top, and remove the redundant normal node if the amalgamation
  supplies it. If the database remains stuck, `mulle-sde clean -g` is the
  documented recovery, but it is heavy: try the order fix first.
- Keep startup and allocator support dependencies at the bottom unless you
  have a specific link-order reason not to.
- `craftorder --uncached` appends a fresh `Craftorder` block after the cached
  one. Do not mistake the cached header for the fresh order.
- `craftorder` omits amalgamated entries because they build as part of their
  parent. If an amalgamation appears in craftorder, inspect its marks
  (`no-share-shirk`, `no-build`) and its position.
- `mulle-sde clean craftorder` only after `mulle-sde craftorder --uncached`
  still shows the old order.

## 5. Wrong headers, libraries, or product

```bash
mulle-sde product list
mulle-sde headerorder --output-format c
mulle-sde link-args --output-format ld
mulle-sde searchpath header
mulle-sde searchpath library
mulle-sde definition list
mulle-sde dependency craftinfo list <dependency>
```

These show what the build will actually include and link. If a dependency is
missing or misordered, fix the sourcetree order or marks; do not hardcode
`-I`/`-L` flags. `dependency craftinfo list` shows per-OS dependency build
settings when a dependency was built with the wrong flags.

## 6. Knowledge

```bash
mulle-sde howto load coder build-system
mulle-sde howto show coder/dependencies/troubleshooting
mulle-sde howto show coder/dependencies/advanced
mulle-sde howto show verifier/testing/quirks
mulle-sde howto search "build craft clean"
mulle-sde howto search "test stale"
```

## Verify

- `mulle-sde doctor --all` no longer reports stale or missing state.
- `mulle-sde verify` says `OVERALL: UPTODATE` for the target platform.
- `mulle-sde test verify` says `OVERALL: UPTODATE` for the test dependencies.
- `mulle-sde craftorder --uncached` has the intended order and no unintended
  amalgamation.
- `mulle-sourcetree list -r -m | grep '^\*'` returns nothing after resolving
  duplicate nodes.
- `mulle-sde check` exits 0, and `mulle-sde craft` or `mulle-sde retest` exits 0.

## Stop

- No `git checkout`, `git revert`, `rm -rf .mulle`, or manual CMake edits.
- No cache or dependency-store deletion just to make a symptom disappear.
- No `VARIABLE=value mulle-sde ...` prefixes; use `-DKEY=value`.
- After two targeted clean/reflect cycles, report the exact commands and output
  and stop.
