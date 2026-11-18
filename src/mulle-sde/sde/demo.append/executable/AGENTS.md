## Executable

mulle-sde cannot see that a dependency's sources or headers changed.
After edits to dependencies run `mulle-sde recraft` (main project, demo) or
`mulle-sde retest` (test project) before trusting a build, a run, or a new
header/symbol. Assuming a dependency edit appears by itself is the number one
time waster.


If `test/` exists it is an isolated mulle-sde project — build and run tests
there, never with a bare `craft`:

```bash
mulle-sde test craft
mulle-sde test run      # compares against .stdout goldens
mulle-sde retest        # after dependency edits: tidy refetch+rebuild, expensive
```

The test project cannot see main-project or dependency edits either — `retest`
is required there.
