## C++

This is a C++ project (`PROJECT_LANGUAGE=cxx`, no separate dialect).

* sources are `*.cpp`/`*.cc`/`*.cxx`, headers are `*.h`/`*.hpp`/`*.hh`/`*.hxx`
* new files: `mulle-sde add src/foo.cpp`
* the C++ standard is `MULLE_CXX_STANDARD` (default 20), set in the project
  environment; the generated `CMakeLists.txt` applies it to every target
* after adding/removing files run `mulle-sde reflect`, then `mulle-sde craft`
