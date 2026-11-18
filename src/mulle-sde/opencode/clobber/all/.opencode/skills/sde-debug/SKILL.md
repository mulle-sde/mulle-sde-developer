---
name: sde-debug
description: Use when code crashes, hangs, or a test fails without an obvious cause.
---

# Debug a crash or hang

Stacktrace first, fix second.

```bash
mulle-sde debug stacktrace [executable] -- [arguments]
mulle-sde debug run
mulle-sde test --gdb run path/to/test
mulle-sde log
mulle-sde doctor
```

## Read it

Frame `#0` is the crash site. Open that file and line before changing anything.
For hangs, capture every thread stack before touching code.

## Knowledge

```bash
mulle-sde howto load debugger debug-crashes
mulle-sde howto load debugger debug-hangs
mulle-sde howto search "crash stacktrace"
mulle-sde howto search "hang deadlock"
# test runtime notes, subscribed as the `test` brain:
mulle-sde howto show gdb-stacktrace
mulle-sde howto show crash-checking-objc-tests
mulle-sde howto show leak-checking-objc-tests
```

## Verify

- One exact command reproduces the failure.
- The stacktrace or thread dump implicates a specific frame.
- The fix makes the reproducer pass and the original test still passes.

## Stop

- No speculative broad rewrites.
- No disabling assertions, skips, or timeouts to hide the symptom.
- 3 failed hypotheses: report the evidence and stop.
