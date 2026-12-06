---
name: sde-troubleshoot
description: Use when project state looks stale or inconsistent, including stale build, test, CMake, dependency, cache, howto, extension, or environment state, or when files on disk disagree with mulle-sde output.
---

# Stale or inconsistent state

Normal compile failure: `sde-build`. Crash/hang: `sde-debug`. One missing dep:
`sde-deps`.

## Diagnose first

```bash
mulle-sde doctor --all
mulle-sde verify
mulle-sde test verify
mulle-sde treestatus --is-uptodate   # exit 4 = sync needed
mulle-sde craftstatus
mulle-sde donefile
mulle-sde log
```

Don't clean until one of these names the stale layer.

- `doctor` = `status`; reports, doesn't repair.
- `verify` compares mtimes only; flags/definitions can change and still say
  `UPTODATE`. Check `mulle-sde definition list`.
- `donefile` is per SDK/platform/configuration; inspect the same triple.
- `treestatus` exit 4: `mulle-sde fetch --quick-check`.
- `MISSING` can be expected for `no-link`/amalgamated nodes; read the
  per-artifact conclusion.
- `test verify` checks test dependency artifacts, not the main product.

## Logs

```bash
mulle-sde log                       # step table
mulle-sde log <step>                # full output
mulle-sde log warnings
mulle-sde log errors
mulle-sde log diff
mulle-sde log --run -1
mulle-sde log runs
mulle-sde log '*' grep -B3 'error:'
```

Logs are timestamped per run: never recraft just to re-read.

## Symptom -> move

| Symptom | First | Next |
|---|---|---|
| `verify` STALE/MISSING | `craft --all` | `clean tidy`, `reflect`, `craft` |
| Old behavior after a source change | `check --clean` | `clean tidy`, `reflect`, `craft` |
| Source not built after add/move | `list --unmatched-files`, `filename <file>` | fix patternfile/extension, `reflect` |
| Stale generated CMake | `reflect` | `clean tidy`, `craft` |
| Tests disagree with main | `test verify` | `retest`, then `sde-test` |
| Sourcetree out of sync | `fetch --quick-check` | `fetch`, `reflect` |
| Stale craftorder | `craftorder --uncached` | `clean craftorder` |
| One dependency stale | `clean <dependency>` | `clean craftorder`, tidy |
| Stale archive/mirror | `clean archive` | `-f clean cache` |
| Stale var/tool cache | `clean varcaches` | `clean tidy` |
| Wrong env value | `env list`, `env get --output-eval <KEY>` | `env remove` / `env --same-scope set <KEY> ""` |
| Missing/stale howto | `howto sync` | `howto refresh` |
| Extension/platform changed | `extension freshen` / `sde-platform` | `clean tidy`, `reflect`, `craft` |
| Wrong backend in multi-config | `config get`, `config list` | `config set <name>`, `reflect` |
| Several targeted fixes failed | stop, report | ask before `clean all` |

## Clean

- Preview: `mulle-sde -n -lx clean <domain>`.
- `clean <dep>` rebuilds from that node only; downstream must react.
- Scope with `--platform`, `--sdk`, `--configuration`.
- `clean cache` = archive + mirror; the mirror needs `-f`.
- `clean varcaches` = `.mulle/var/<host>/<user>/*/cache` only.
- `clean all` drops the dependency folder; never without approval.

## Duplicates / order

```bash
mulle-sde craftorder --names
mulle-sde craftorder --cached --names
mulle-sde craftorder --print-craftorder-file
mulle-sourcetree list -r -m | grep '^\*'
mulle-sourcetree star-search <node-address>
```

- A leading `*` = the same node address is defined more than once.
- Higher marks override lower: move the intended definition up, re-check
  `craftorder --uncached`.
- Amalgamations go first/top; a normal node before one warns "squatted".
- `craftorder --uncached` appends a fresh block; don't read the cached header
  as fresh.
- Keep startup/allocator deps at the bottom unless link order says otherwise.

## What will actually build

```bash
mulle-sde product list
mulle-sde headerorder --output-format c
mulle-sde link-args --output-format ld
mulle-sde searchpath header
mulle-sde searchpath library
mulle-sde definition list
mulle-sde dependency craftinfo list <dep>
```

Fix order/marks, not `-I`/`-L` flags.

## Done

- `doctor --all` clean; `verify` OVERALL UPTODATE; `test verify` UPTODATE.
- `craftorder --uncached` has the intended order.
- `mulle-sourcetree list -r -m | grep '^\*'` returns nothing.
- `check` (and `craft`/`retest`) exit 0.

## Stop

- No `git checkout`/`revert`, `rm -rf .mulle`, or manual CMake.
- No cache or dependency-store deletion to hide a symptom.
- After two targeted clean/reflect cycles: report and stop.
