---
name: sde-platform
description: Use when cross-compiling or switching the active platform or UI backend.
---

# Cross-compile / switch backend

```bash
mulle-sde platform list
mulle-sde platform show
mulle-sde platform add windows
mulle-sde platform set windows root /opt/my-cross-toolset-root
mulle-sde platform set windows emulator wine
mulle-sde platform enable windows
mulle-sde platform disable windows
mulle-sde platform remove windows
```

UI backend (MulleUIOS):

```bash
mulle-sde dependency config MulleUIOS glfw
mulle-sde dependency config MulleGLFW wayland   # x11 | macos
mulle-sde dependency config MulleUIOS sdl-d3d11 # Windows
mulle-sde clean tidy && mulle-sde reflect
```

## Done

- `mulle-sde platform get <platform> <key>` returns what you set.
- `mulle-sde craft` and `mulle-sde test --platform <platform> craft` succeed.

## Stop

- No toolchain-file or `cmake/` edits.
- No manual `CC`/`SDK` overrides.
