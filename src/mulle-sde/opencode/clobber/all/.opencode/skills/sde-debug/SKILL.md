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
mulle-sde doctor
mulle-sde log
```

- Frame `#0` is the crash site; open that file:line before changing anything.
- Hang: capture every thread's stack before touching code.
- Existing notes: `mulle-sde howto show gdb-stacktrace`,
  `crash-checking-objc-tests`, `leak-checking-objc-tests`.

## Done

- One command reproduces the failure.
- The stack trace names a specific frame.
- The fix makes the reproducer and the original test pass.

## Stop

- No broad speculative rewrites.
- Don't disable assertions, skips, or timeouts to hide the symptom.
- 3 failed hypotheses: report the evidence and stop.
