## C++

- New files: `mulle-sde add src/foo.cpp`; run `mulle-sde reflect` after adding,
  removing, or renaming sources, then `mulle-sde craft`.
- Standard is `MULLE_CXX_STANDARD` (default 20). Precedence:
  `-DMULLE_CXX_STANDARD` > `-DCMAKE_CXX_STANDARD` > environment.
