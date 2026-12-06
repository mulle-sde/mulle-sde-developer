---
name: sde-screenshot
description: Use when you need to see what a demo, app, or render actually produced - screenshot, framebuffer dump, PNG output - instead of reasoning from numbers, or when the visual result looks blank, stale, or wrong.
---

# Look at the artifact

A clean build is not rendering proof. Capture a PNG, then open it with `read` so
you see the pixels. Don't describe an image from trace output.

| App | Capture |
| --- | --- |
| `UIPureWindow` demo/app | `UIWindowDebuggingFlags=0x08000000` + `--mulleui-frames` |
| Late state (frame 370) | `--mulleui-fast-forward N` + one frame |
| `UIGame` | `--mulleui-dump-tick N` |
| Debug build | `F7` -> `screenshot.png` |
| Offscreen | `CGFramebuffer` / `MulleUIWriteImageToPNGFileSequence` |

## Frame dump

```bash
rm -f refresh-image*.png .mulle-refresh-image*-count
mulle-sde -DUIWindowDebuggingFlags=0x08000000 run --timeout 60 --mulleui-frames 5 <demo>
ls -t refresh-image*.png | head -1
```

- `0x08000000` = `UIWindowDebugDumpFrameToFile`: every rendered frame.
- `--mulleui-frames N` exits 0 after N rendered frames.
- Options go **before** the executable name; after it they go to the app.
- Generous `--timeout`: llvmpipe can take seconds per frame.
- Selector `--mulleui-dump-frames A..B` currently asserts
  `[self needsDisplay]` (`UIPureWindow+Thread.m`); use the recipe above.

## Late state

Frame 370 at 60 Hz is six seconds per attempt; simulate it.

```bash
mulle-sde -DUIWindowDebuggingFlags=0x08000000 run --timeout 60 \
   --mulleui-fast-forward 370 --mulleui-frames 1 <demo>
```

- `--mulleui-fast-forward N` (env `UIPureWindowFastForwardFrames=N`) runs N
  frames before the first presented one, before the render thread starts.
- Step is `1/frameRate`; no wall clock, audio silent (`isTimeSimulated`).
- Skipped frames present nothing, but frame callbacks run, so state advances.
- Don't pair with `--replay` yet; replay doesn't advance on simulated time.
- Keep the raw rate; restoring `60.0` waits 60 s/frame.
- Retained mode can leave `needsDisplay` clear and assert in
  `windowThreadMain:`. Framework state: don't patch it; fall back to the
  from-zero recipe and report.

## Tick dump (UIGame)

```bash
mulle-sde run -- --mulleui-dump-tick 120
mulle-sde run -- --mulleui-dump-ticks 20,60,120
```

Writes `tick-N.png` and exits. Don't combine with frame dump or fast-forward.

## Offscreen

- `CGFramebuffer` -> write its `bitmapImage` to PNG.
- `MulleUIWriteImageToPNGFileSequence(image, "name")` (and `...Async`) emit
  numbered PNGs for objects that expose `bitmapImage`.

## Look

```bash
ls -t *.png | head
identify refresh-image*.png
chafa -f symbols -s 80x40 "$(ls -t refresh-image*.png | head -1)"   # optional
```

Then `read` the newest PNG.

- Black or empty = capture failed, not a decode problem.
- Compare with a known-good frame when it looks off.

## Gotchas

- One frame can exit before the flush; use several, inspect the newest non-black.
- `-DKEY=VALUE` is a runtime env var, not a compiler define (`-DCFLAGS` for that).
- `UIWindowDebuggingFlags` is read in `+initialize`; set before start.
- Dumps are numbered and accumulate; clear stale ones first.
- Tracing is off by default; leave `--mulleui-trace` out.

## Done

- New PNG exists, is non-black, and was opened with `read`.
- You can name what is drawn.
- For a regression, keep the frame or the exact command.

## Stop

- No visual claim from build, trace, or numbers alone.
- No source edits to "fix" a capture this workflow did not produce.
- Still black after several frames: report the command and PNG path.
