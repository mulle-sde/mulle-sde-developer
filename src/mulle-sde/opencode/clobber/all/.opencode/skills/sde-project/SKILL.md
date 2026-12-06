---
name: sde-project
description: Use when creating a project, adding, moving, or removing source files, installing an extension, or changing project settings.
---

# Create or reshape a project

Look first: `mulle-sde view`, `mulle-sde status`.

## Sources

```bash
mulle-sde add src/Foo.m        # template + reflect
mulle-sde move src/A.m src/B.m
mulle-sde remove src/Old.m
mulle-sde reflect              # after any manual add/move/remove
```

## Project

```bash
mulle-sde init -d . library    # -e <extension>, -m <meta>
mulle-sde extension list
mulle-sde extension add <vendor>/<name>
mulle-sde extension freshen
mulle-sde env get PROJECT_LANGUAGE
mulle-sde env get PROJECT_DIALECT
```

## Done

- `mulle-sde list | grep <file>` shows the file after add or move.
- `mulle-sde view` reports the intended language and extensions.

## Stop

- No hand-editing `CMakeLists.txt`, `cmake/`, or `.mulle/`.
- No `VARIABLE=value mulle-sde ...`; use `-DKEY=value`.
