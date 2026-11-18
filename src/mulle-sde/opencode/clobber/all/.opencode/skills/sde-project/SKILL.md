---
name: sde-project
description: Use when creating a project, adding, moving, or removing source files, installing an extension, or changing project settings.
---

# Set up or reshape a mulle-sde project

Run these commands. Do not hand-edit `CMakeLists.txt` or other build files.

## 1. Look first

```bash
mulle-sde view
mulle-sde status
```

## 2. Create a project (only when asked)

```bash
mulle-sde init -d . library
```

Use `-e <extension>` for extras and `-m <meta>` for the language/buildtool meta extension.

## 3. Add, move, remove a source file

```bash
mulle-sde add src/Foo.m        # creates files from a template and reflects
mulle-sde move src/A.m src/B.m
mulle-sde remove src/Old.m
mulle-sde reflect              # after any manual add, remove, or rename
```

## 4. Extensions and settings

```bash
mulle-sde extension list
mulle-sde extension add <vendor>/<name>
mulle-sde extension freshen
mulle-sde env get PROJECT_LANGUAGE
mulle-sde env get PROJECT_DIALECT
```

## 5. Knowledge

```bash
mulle-sde howto load coder file-organization
mulle-sde howto load coder build-system
mulle-sde howto show orchestrator/multi-project
mulle-sde howto search "add reflect extension"
mulle-sde howto search "demo standalone project"
mulle-sde howto search "objc file organization"
```

## Verify

- `mulle-sde list | grep <file>` shows the file after add or move.
- `mulle-sde view` reports the intended language and extensions.

## Stop

- No manual `CMakeLists.txt`, `cmake/`, or `.mulle/` edits.
- No `VARIABLE=value mulle-sde ...` prefixes; use `-DKEY=value` instead.
