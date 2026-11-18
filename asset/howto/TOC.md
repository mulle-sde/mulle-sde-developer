# Table of contents

| ID | Title | What it covers | Members | Updated | Tags |
|---|---|---|---|---|---|
| coder/build-system | mulle-sde Build System Guidelines | mulle-sde owns craft, run, and reflect; don't run cmake or edit build files. |  | 2026-10-19 | build, check, craft, run |
| coder/c-styleguide | c-styleguide | C naming, headers, and formatting rules for mulle projects, not generic advice. |  | 2026-09-06 | c, edit, styleguide |
| coder/crosscompiling | mulle-sde Crosscompiling | Switch platforms with `mulle-sde platform`; no manual toolchain juggling. |  | 2026-09-06 | crosscompile, linux, windows |
| coder/dependencies | mulle-sde Dependency and File Inclusion Guidelines | Third-party code? `dependency add`. System libraries? `library add`. Non-CMake builds? `craftinfo`. Redundant dependency? `dependency doctor`. | advanced,examples,troubleshooting | 2026-11-16 | add, addiction, amalgamation, archive, autoreconf, autotools, build, build-script, cmake, configure, configureflags, conflict, copy, craft, craftinfo, dependenciesandlibraries, dependency, doctor, downstream, duplicate, indirect, inherit, library, link, make, missing, mulle-sde, no-cmake-inherit, no-share-shirk, ordering, preload, propagation, run, sourcetree, superfluous, tarball, transitive |
| coder/file-organization | File Organization | `mulle-sde add` creates the file, reflects it, and updates the build. |  | 2026-09-06 | add, file, header, include, multi-file, organization, reflect, source, split |
| debugger/debug-crashes | mulle-sde Debug Crashes Guidelines | **When code crashes: stacktrace first, fix second.** |  | 2026-09-06 | crash, debug, debugging, stacktrace |
| debugger/debug-hangs | mulle-sde Debug Hangs Guidelines | **When a test or process hangs: get all thread stacks first, fix second.** |  | 2026-09-06 | deadlock, debug, debugging, freeze, hang, stacktrace, stuck |
| orchestrator/multi-project | Working with multiple mulle projects | `test/` and `demo/` are separate mulle-sde projects; `demo/` is standalone, not a subproject. |  | 2026-11-11 | cache, demo, dependency, mulle-sde, multi-project, multiple, projects, standalone, subproject |
| orchestrator/navigation | Navigating Codebases with mulle-sde | Find code by what you know. Known symbol: `code symbol --dependencies` (headers, ctags) or `code search` (roam). Unknown: `api grep`/`code grep` and narrow with `head`/`grep`. |  | 2026-11-12 | api, code, ctags, grep, head, lookup, navigation, roam, search, symbol |
| verifier/testing | Testing | `test/` is isolated: know stale state, retest, and what CC/CFLAGS ignore. | quirks,coverage | 2026-11-16 | agent, ai, coverage, golden, nondeterministic, output, parallel, quirks, retest, run, serial, test, testing, timeout, valgrind, vibecoding, wine, workflow |
