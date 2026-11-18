## Build files

Never hand-edit the build; it is generated. Only these are touched, and
preferably via `mulle-sde`:

| Path | Editable |
| --- | --- |
| `CMakeLists.txt` | yes, high-level settings |
| `cmake/` | yes, overrides (copy from `cmake/share/`) |
| `cmake/share/` | no, `mulle-sde upgrade` owns it |
| `cmake/reflect/` | no, `mulle-sde reflect` owns it |
