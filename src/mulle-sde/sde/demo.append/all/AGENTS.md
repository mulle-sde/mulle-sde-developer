# mulle-sde project

This file is the project's facts and command map. Re-read it after a compaction
instead of guessing. `mulle-sde howto` is the manual (`roles`, `topics`, `show`,
`load`), `mulle-sde search` finds docs by intent, `mulle-sde api` is the API
reference, `mulle-sde code` finds code.

## Situation → command

| If you need to ... | Run |
| --- | --- |
| which howto applies | `mulle-sde howto roles`, then `mulle-sde howto topics <role>`; free-form: `mulle-sde howto search "<words>"` |
| list/read a howto | `mulle-sde howto list` / `mulle-sde howto show --role <role> --topic <topic>` (`--file quirks` for one member) |
| a whole howto bundle | `mulle-sde howto load --role <role> --topic <topic>` (index, quirks, patterns) |
| the coding style | `mulle-sde howto show --role coder --topic c-styleguide` (`objc-styleguide` for ObjC; no C++ topic yet) |
| find an API | `mulle-sde search --api "<words>"`, `mulle-sde api list`, `mulle-sde api cat <lib>` |
| find a symbol | `mulle-sde code search <sym>` / `mulle-sde code symbol --dependencies` |
| who calls it | `mulle-sde code callers <sym>` |
| add a source file | `mulle-sde add src/foo.<ext>` (auto-reflects) |
| files added/removed/renamed | `mulle-sde reflect` BEFORE check/craft |
| fast syntax/type check | `mulle-sde check` (no link, ~1s) |
| linked binary | `mulle-sde craft` (`-g` rebuild, `--clean` first) |
| run it | `mulle-sde run` |
| build log | `mulle-sde log`, then `mulle-sde log <step>` |
| build, run, or test seems stale | `mulle-sde verify` (or `mulle-sde test verify`), before recrafting or cleaning |
| editing shell code | `mulle-bashfunctions toc` first |

## Hard rules

- No destructive git (`revert`, `checkout`, `reset`, `clean`): it destroys work.
- Do not bypass `mulle-sde` for the build: no `cmake`, `make`, manual compiler
  calls, or hand-edited generated files.
- `VARIABLE=val mulle-sde ...` is dropped (env is rebuilt). Use `-DKEY=VAL`:
  `mulle-sde -DCFLAGS="-DX=1" craft`, `mulle-sde -DCC=tcc craft`.
- Do not switch vibecoding off to get unstuck. Ask the user.
- Craft/build failed? Read `mulle-sde log` and `mulle-sde <cmd> help`. Never
  re-run a build just to read or grep its output.
- A build, run or test that looks stale is diagnosed with `mulle-sde verify`
  (or `mulle-sde test verify`), before recrafting or cleaning. Do not inspect
  `dependency/`, `stash/`, `kitchen/` or other build internals for staleness.
- Avoid pipes like `cmd | head/grep/tail`: they hide the exit status and truncate
  mid-line, inviting a re-run. Redirect to a file once, then read/grep that
  file: `mulle-sde craft >/tmp/craft.txt 2>&1; grep ... /tmp/craft.txt`.

## Done means verified

`check` (or `craft` if you need a binary), read `log` for your errors, run/test
the changed behavior, inspect a real artifact for visual output. State what you
could not verify. A compile alone is not proof. If a result looks stale, run
`mulle-sde verify` before trusting or rebuilding it.
