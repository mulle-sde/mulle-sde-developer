## 0.32.0




* header and compile phases now configure successfully even when a dependency library does not exist yet
* plain (single-phase) configures and link phases still fail loudly, naming the missing library
* header-only libraries (INTERFACE targets) no longer abort the configure on missing compile/link targets








feature: migrate the OpenCode extension to the V2 mulle-guard plugin

* replace the V1 `mulle-opencode` plugin with the V2 `mulle-guard` plugin, which auto-loads from `.opencode/plugins/` and needs no `opencode.json` entry
* re-assert the mulle-sde operating rules on every model call, so they survive context growth and compaction instead of decaying after session start
* add ``mulle_code`,` ``mulle_search`,` ``mulle_howto`,` and ``mulle_api`` tools that stay available even for agents whose `bash` is restricted
* add ``mulle_search`` (Google-like search over howto + api + docs) and steer `grep`/`glob` away from code and doc questions
* add the `sde-screenshot` skill: capture a rendered frame to PNG and open it with `read` instead of guessing at the result
* drop the `sde-howto` and `sde-code` skills; their essentials now live in the always-on rules and the ``mulle_*`` tools

**BREAKING**: the V1 plugin (`.opencode/plugin/mulle-opencode/`, `@opencode-ai/plugin`, and the `"plugin": [...]` config key) is removed — the V2 server refuses to load it. Any root `opencode.json` plugin entry must be deleted.


feature: rework opencode/kiro agents and move howto docs to asset/


feature: add experimental C++ project support

* new `mulle-sde/cxx-developer` meta extension to create C++ projects (CMake `LANGUAGES CXX`), e.g. `mulle-sde init -m mulle-sde/cxx-developer executable`
* C++ standard selectable via ``MULLE_CXX_STANDARD`` (default 20), applied to library, executable and framework targets, overriding the C++11 default that mulle-cmake pins; ``-DMULLE_CXX_STANDARD`` and ``-DCMAKE_CXX_STANDARD`` take precedence over the environment
* new `mulle-sde add` oneshot templates for `.cpp`, `.cc`, `.cxx`, `.hpp`, `.hh` and `.hxx` source/header files
* `mulle-sde/opencode` now installs the `mulle-opencode` plugin, exposing ``mulle_api`,` ``mulle_code`` and ``mulle_howto`` tools and reminding the agent to use the isolated `test/` workflow instead of hand-rolled harnesses


### 0.31.1


* consumers that only ``target_link_libraries()`` a library now find headers by their installed-style path (e.g. ``<mulle-core/mulle-core.h>``) again
* raise minimum CMake requirement from 3.13 to 3.30 in the project templates
* whole-archive force-link propagation now requires CMake 3.30, fixing the "has already occurred without any feature or 'DEFAULT' feature" generate error seen with 3.24-3.29
















* Prevent fallback from pulling in sibling installs that duplicate headers or escape the selected architecture
* Include, library, and framework fallback paths are now added individually only when missing from the primary SDK path

* revised cmake support for FetchContents and `add_subdirectory`
* fixed fallback code Debug -> Release

## 0.31.0






* Prevent fallback from pulling in sibling installs that duplicate headers or escape the selected architecture
* Include, library, and framework fallback paths are now added individually only when missing from the primary SDK path

* revised cmake support for FetchContents and `add_subdirectory`
* fixed fallback code Debug -> Release


### 0.30.0

* added mulle-sde/kiro extra extension with AI agents and skills
* added mulle-sde/copilot extra extension for AI code generation
* restructured opencode dispatcher for better AI support
* reorganized howtos and added INTERFACE_DEPENDENCY_PROPAGATION documentation
* improved library CMake support

### 0.29.2

Various small improvements
