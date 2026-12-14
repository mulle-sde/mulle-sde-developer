import { execFile } from "node:child_process"
import { Plugin } from "@opencode/plugin"

// mulle-guard: keeps a mulle-sde agent on the rails.
//
// 1. Re-asserts the operating rules on EVERY model call (session "context" hook),
//    so they can't decay or be compacted away.
// 2. Steers code questions to `mulle_code` (mulle-sde code / roam) and doc
//    questions to `mulle_search` (mulle-sde search) instead of grep/glob.
// 3. Exposes mulle_code / mulle_search / mulle_howto / mulle_api as first-class
//    tools so they work even where bash is restricted.

const RULES = [
  "MULLE-SDE OPERATING RULES — this is a mulle-sde project. Follow these every turn.",
  "",
  "Deep runbooks live in the `sde-*` skills (sde-test, sde-build, sde-deps, sde-project, sde-debug, sde-troubleshoot, sde-platform, sde-screenshot). The `mulle_*` tools cover routine lookups; load a skill with the `skill` tool for a hard task, or the user can force one with `@`.",
  "For anything visual, `sde-screenshot` has the capture commands and the reminder to open the PNG with `read`.",
  "",
  "1. SEARCH, DON'T GREP. For code/symbol questions use the `mulle_code` tool (mulle-sde code:",
  "   grep/search/symbol/callers/callees/refs/map; searches the project AND crafted deps via roam).",
  "   Use `mulle_search` (mulle-sde search) as the Google-like search over howto + api + docs.",
  "   Plain grep/glob are for everyday file work only, never for understanding code.",
  "2. READ FIRST. For a loose or random question use `mulle_search` (`mulle-sde search`,",
  "   semantic over howto + api + docs; prefix howto: to restrict). For a howto, use",
  "   `mulle_howto roles` -> `topics` -> `show`/`load` (`mulle-sde howto ...`). There is almost",
  "   always a command and a howto for what you are about to hand-roll. Don't guess, don't invent, don't hack.",
  "3. TESTS ARE THEIR OWN PROJECT. Read `mulle-sde howto testing` before test work. Build/run",
  "   with `mulle-sde test craft` / `mulle-sde test run` / `mulle-sde retest`. Never bare `craft`.",
  "4. NEVER EDIT GENERATED FILES. README.md is built from `cola/*.bud` (mulle-readme-cms).",
  "   `src/reflect/**`, `cmake/reflect/**`, `*-version.h` come from `mulle-sde reflect`.",
  "   Edit the source, then regenerate.",
  "5. NEVER HAND-EDIT THE BUILD. No `cmake`, no `make`, no editing `cmake/**` or `CMakeLists.txt`",
  "   to work around a failure. Read the howto, use `mulle-sde`.",
  "6. NEVER ASSUME AN API. `mulle-sde api cat <lib>` gives signatures, not behavior; read the",
  "   header or source and the matching howto before relying on a call.",
  "7. LOOK AT THE ARTIFACT. For anything visual, capture a frame/screenshot and look at it.",
  "   Don't reason from numbers or describe what you imagine.",
  "8. REUSE BEFORE YOU WRITE. Check sibling projects for an existing implementation first.",
  "9. ACT. Do the task. Don't over-explore, don't deep-dive to infinity, don't stall waiting to",
  "   be motivated. Ask only when genuinely blocked.",
  "10. MULLE IDIOMS, NOT RAW C. `mulle_buffer_do` not `char buf[256]`; `mulle_alloca_do` /",
  "    `mulle_pointerarray_do` not malloc; `NSInteger`/`NSUInteger` not `int`/`uint64_t`;",
  "    observable properties; factory methods.",
  "11. BE EXEMPLARY. No cargo-culted patterns from other ecosystems. Match the project's conventions.",
  "    Before editing: `mulle-sde howto topics coder`, then `mulle-sde howto show",
  "    --role coder --topic c-styleguide` (or `objc-styleguide`).",
].join("\n")

function runMulle(argv, cwd) {
  return new Promise((resolve) => {
    execFile(
      "mulle-sde",
      argv,
      { cwd, timeout: 180000, maxBuffer: 64 * 1024 * 1024 },
      (err, stdout, stderr) => {
        const out = `${stdout || ""}${stderr || ""}`.trim()
        if (err) resolve(out || `mulle-sde ${argv.join(" ")} failed: ${err.message}`)
        else resolve(out || "(no output)")
      },
    )
  })
}

const CODE_ACTIONS = ["grep", "search", "find", "symbol", "callers", "callees", "refs", "map", "lsp"]

export default Plugin.define({
  id: "mulle-guard",
  async setup(ctx) {
    const directory = ctx.location.directory

    // (1) Hammer: re-assert the rules on every model call.
    try {
      await ctx.session.hook("context", (event) => {
        event.system.push({ type: "text", text: RULES })
      })
    } catch (e) {
      console.error(`mulle-guard: context hook failed: ${e?.message ?? e}`)
    }

    // (2)+(3) Tools + grep steering.
    await ctx.tool.transform((editor) => {
      editor.update("grep", (tool) => {
        tool.description =
          "Search raw file contents with a regex. Fine for everyday file work. " +
          "For CODE questions (what exists / where is X / who calls X) use the `mulle_code` tool; " +
          "for howto/api docs use `mulle_search`."
      })

      editor.add({
        name: "mulle_code",
        description:
          "Search and navigate source code across this project AND its crafted dependencies, " +
          "via mulle-sde code (roam/ctags). PREFER THIS over grep/glob for code questions. " +
          "Actions: grep (full-text in code/comments), search (find symbols by name), " +
          "find (header/library/symbol in deps), symbol (list symbols), " +
          "callers/callees/refs (call-graph), map (project skeleton), lsp (emit resolved lsp.json).",
        input: {
          type: "object",
          properties: {
            action: { type: "string", enum: CODE_ACTIONS },
            query: { type: "string", description: "pattern/symbol/query" },
            kind: { type: "string", description: "kind for action=find, e.g. header, library, symbol" },
          },
          required: ["action"],
          additionalProperties: false,
        },
        async execute(input) {
          const a = input.action
          let argv
          if (a === "grep") argv = ["code", "grep", input.query ?? ""]
          else if (a === "search") argv = ["code", "search", input.query ?? ""]
          else if (a === "find") argv = ["code", "find", input.kind ?? "header", input.query ?? ""]
          else if (a === "symbol") argv = ["code", "symbol"]
          else if (a === "map") argv = ["code", "map"]
          else if (a === "lsp") argv = ["code", "lsp"]
          else argv = ["code", a, input.query ?? ""]
          return { content: await runMulle(argv, directory) }
        },
      })

      editor.add({
        name: "mulle_search",
        description:
          "Google-like semantic search over this project's howto, api and docs (mulle-sde search). " +
          "Use it to find the right howto or API doc by intent, e.g. 'howto:memory' or 'api: audio'. " +
          "Bare terms are OR-ed; +term requires, -term excludes; prefix howto:, api:, docs: to restrict.",
        input: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "search terms; may include howto:/api:/docs: prefixes and +term/-term",
            },
            limit: { type: "integer", description: "max results (default 10)" },
            refresh: {
              type: "boolean",
              description: "refresh the document index first (slower); use if results are empty",
            },
          },
          required: ["query"],
          additionalProperties: false,
        },
        async execute(input) {
          const terms = String(input.query).split(/\s+/).filter(Boolean)
          const argv = ["search"]
          if (input.limit) argv.push("--limit", String(input.limit))
          if (!input.refresh) argv.push("--no-update")
          argv.push(...terms)
          return { content: await runMulle(argv, directory) }
        },
      })

      editor.add({
        name: "mulle_howto",
        description:
          "Read the project's mulle-sde howto knowledge base. Start from `roles` and `topics`, " +
          "then `show` the one bundle you need before implementing or answering. `search` ranks " +
          "bundles by keywords (`mulle-sde howto search`), `load` emits index+quirks+patterns in " +
          "one call, and `grep` is for literal text.",
        input: {
          type: "object",
          properties: {
            action: { type: "string", enum: ["roles", "topics", "search", "show", "load", "list", "grep"] },
            role: { type: "string", description: "role for action=topics/show/load" },
            name: { type: "string", description: "topic for action=show/load" },
            query: { type: "string", description: "words for action=search; literal pattern for action=grep" },
          },
          required: ["action"],
          additionalProperties: false,
        },
        async execute(input) {
          const a = input.action
          let argv
          if (a === "list") argv = ["howto", "list"]
          else if (a === "roles") argv = ["howto", "roles"]
          else if (a === "topics") argv = ["howto", "topics", input.role ?? ""]
          else if (a === "search") argv = ["howto", "search", input.query ?? ""]
          else if (a === "load") argv = ["howto", "load", "--role", input.role ?? "", "--topic", input.name ?? ""]
          else if (a === "show") {
            argv = input.role
              ? ["howto", "show", "--role", input.role, "--topic", input.name ?? ""]
              : ["howto", "show", input.name ?? ""]
          }
          else argv = ["howto", "grep", input.query ?? ""]
          return { content: await runMulle(argv, directory) }
        },
      })

      editor.add({
        name: "mulle_api",
        description:
          "Discover the APIs/symbols/classes available from crafted dependencies (mulle-sde api). " +
          "Use for 'what APIs exist?' / 'how do I do X with the deps?'. " +
          "Actions: list, cat (a doc by name), search (keyword search over API docs), symbols/functions/methods/classes/factories.",
        input: {
          type: "object",
          properties: {
            action: {
              type: "string",
              enum: ["list", "cat", "search", "symbols", "functions", "methods", "classes", "factories"],
            },
            name: { type: "string", description: "dependency/doc name for action=cat" },
            query: { type: "string", description: "search terms for action=search" },
          },
          required: ["action"],
          additionalProperties: false,
        },
        async execute(input) {
          const a = input.action
          let argv
          if (a === "list") argv = ["api", "list"]
          else if (a === "cat") argv = ["api", "cat", input.name ?? ""]
          else if (a === "search") argv = ["search", "--api", "--no-update", input.query ?? ""]
          else argv = ["api", a]
          return { content: await runMulle(argv, directory) }
        },
      })
    })

    console.error("mulle-guard: loaded")
  },
})
