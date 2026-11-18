import { tool } from "@opencode-ai/plugin"
import { execFileSync } from "node:child_process"
import { statSync } from "node:fs"
import { join } from "node:path"

// mulle-opencode: nudges an opencode agent toward mulle-sde's api/code/howto
// tools instead of raw grep/find/make, and surfaces the "test/ is its own
// isolated project" staleness rule when a test project exists and a bare
// build command runs.
//
// All features are on by default. Set the MULLE_OPENCODE_DISABLE env var to a
// comma-separated list (system, staleness, stalehook, grepdesc, tool) to turn
// individual pieces off for debugging/ablation.
const DISABLED = new Set(
  String(process.env.MULLE_OPENCODE_DISABLE ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
)
const on = (lever) => !DISABLED.has(lever)

const isDirectory = (path) => {
  try {
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}

function runMulle(argv, cwd) {
  try {
    return execFileSync("mulle-sde", argv, {
      encoding: "utf8",
      timeout: 60000,
      cwd: cwd || process.cwd(),
      maxBuffer: 16 * 1024 * 1024,
    })
  } catch (e) {
    const out = `${e.stdout || ""}${e.stderr || ""}`
    const msg = out.trim() ? out : e.message || String(e)
    return `ERROR running 'mulle-sde ${argv.join(" ")}': ${msg}`
  }
}

const DISCOVERY_RULE =
  "This is a mulle-sde project. Match the task to the right tool: " +
  "(1) DISCOVERY - 'what APIs/symbols/classes/functions are available?' or 'how do I do X " +
  "with the dependencies?' -> prefer `mulle_api` (mulle-sde api: list/cat/symbols/functions/" +
  "methods/classes/grep/context/apropos over crafted dependency docs). " +
  "(2) EXISTING SOURCE - 'where is X defined / who calls X' in this project's own source " +
  "-> prefer `mulle_code` (grep/search/callers/callees/refs). " +
  "(3) CONVENTIONS - project-specific rules/behavior -> consult `mulle_howto`. " +
  "For ordinary file reads, edits and simple name lookups, `grep`/`glob` remain perfectly " +
  "fine. mulle-sde's api/code/howto tools search the project AND its crafted dependencies, " +
  "so they're usually more accurate for codebase questions than plain grep/glob."

const STALENESS_RULE =
  "STALENESS RULE: If you catch yourself wondering whether tests, build output, " +
  "dependencies or generated files are stale / out of date / up to date, or about to " +
  "re-run or re-craft to be safe - STOP and read the testing howto first: " +
  "`mulle_howto` with action='show' name='testing' (i.e. `mulle-sde howto show testing`). " +
  "Key facts it explains: the `test/` directory is its own ISOLATED mulle-sde project " +
  "(the main project is only a dependency), so use `mulle-sde test craft` / " +
  "`mulle-sde test run` / `mulle-sde retest`, not bare `mulle-sde craft`; to pick up " +
  "dependency changes, `mulle-sde retest` (fetches anew, wipes old kitchen/dependency " +
  "dirs). Read it, then continue."

const STALEHOOK_TIP =
  "\n\n[NOTE from mulle-opencode] If you are unsure whether tests/build output/" +
  "dependencies are stale, read the testing howto before acting: " +
  "`mulle-sde howto show testing` (or `mulle_howto` action='show' name='testing'). " +
  "Key points: the test/ dir is its own ISOLATED mulle-sde project; use " +
  "`mulle-sde test craft`/`test run`/`retest` (not bare `mulle-sde craft`); " +
  "`mulle-sde retest` picks up dependency changes by re-fetching and wiping old " +
  "kitchen/dependency dirs."

const HANDROLLED_TEST_TIP =
  "\n\n[NOTE from mulle-opencode] It looks like you are writing an ad-hoc test " +
  "harness and compiling it by hand. Don't. This is a mulle-sde project with a " +
  "built-in test workflow - read `mulle-sde howto show testing` and use it:\n" +
  "  mulle-sde test init            # once, if test/ does not exist yet\n" +
  "  mulle-sde add test/Foo/01_x.m  # add a test file under test/\n" +
  "  mulle-sde test craft           # build the (isolated) test project\n" +
  "  mulle-sde test run test/...    # run it, compare against .stdout golden files\n" +
  "Put tests under test/ (each test is a C/ObjC program with main() that returns 0 " +
  "and prints deterministic output compared to a .stdout file) - do not write " +
  "throwaway programs to /tmp and link them with the compiler yourself."

// A test file written outside the project's test/ tree, or to /tmp, is a sign of
// a hand-rolled harness we want to redirect.
const isHandrolledTestWrite = (input, cwd) => {
  const toolName = String(input.tool ?? "").toLowerCase()
  if (toolName !== "write" && toolName !== "edit" && toolName !== "create") return false
  const args = input.args ?? {}
  let path = String(args.filePath ?? args.path ?? args.filename ?? "")
  if (!path) return false
  const lower = path.toLowerCase()
  if (!/\.(c|m|mm|cpp|cc)$/.test(lower)) return false
  const inTestTree = /(^|\/)test\//.test(path)
  const root = cwd ? cwd.replace(/\/+$/, "") : ""
  const underCwd = root && (path === root || path.startsWith(root + "/"))
  const inTmp = (/^\/tmp\//.test(path) || /^\/var\/tmp\//.test(path)) && !underCwd
  const testishName = /(test|spec|harness|check|verify)/.test(lower)
  // A C/ObjC file to a throwaway tmp location outside the project, or a
  // test-ish named file outside the project's test/ tree, is a hand-rolled harness.
  if (inTmp) return true
  return testishName && !inTestTree && !underCwd
}

// A bash command that hand-invokes a compiler instead of using mulle-sde test.
const isHandrolledCompile = (input) => {
  const toolName = String(input.tool ?? "").toLowerCase()
  if (toolName !== "bash" && toolName !== "shell" && toolName !== "sh") return false
  const args = input.args ?? {}
  const cmd = String(args.command ?? args.cmd ?? args.cmdline ?? "")
  // invoking a C/ObjC compiler directly (not via mulle-sde)
  const invokesCC = /(?:^|[^\w/-])(?:mulle-clang|clang\+\+|clang|gcc|cc|\$CC|\$\{CC\})(?:\s|$)[^|;&]*\s-o\s+\S+/.test(
    cmd
  )
  const usesMulleTest = /\bmulle-sde\s+(test|retest)\b/.test(cmd)
  return invokesCC && !usesMulleTest
}

// Trigger on the COMMAND / arguments only (not arbitrary tool output), so we
// don't append a note just because some output happens to contain "stale".
// Test commands already follow the test workflow, so they are not nudged.
const looksLikeBuildTest = (input) => {
  const toolName = String(input.tool ?? "").toLowerCase()
  const args = input.args ?? {}
  const cmd = String(args.command ?? args.cmd ?? args.cmdline ?? "")
  if (toolName === "bash" || toolName === "shell" || toolName === "sh") {
    if (/\bmulle-sde\s+(test|retest)\b/.test(cmd)) return false
    return /\bmulle-sde\s+(craft|clean|build|rebuild)\b|\bmake\b|\bctest\b|\bcmake\b/.test(
      cmd
    )
  }
  return false
}

export const MullePlugin = async (ctx) => {
  const cwd = ctx?.directory ?? ctx?.worktree ?? process.cwd()
  const hasTestProject = () => isDirectory(join(cwd, "test"))
  const hooks = {}
  const tools = {}

  if (on("system") || on("staleness")) {
    hooks["experimental.chat.system.transform"] = async (_input, output) => {
      if (on("system")) output.system.push(DISCOVERY_RULE)
      if (on("staleness") && hasTestProject()) output.system.push(STALENESS_RULE)
    }
  }

  if (on("stalehook")) {
    hooks["tool.execute.after"] = async (input, output) => {
      if (typeof output.output !== "string") return
      if (output.output.includes("[NOTE from mulle-opencode]")) return
      if (isHandrolledTestWrite(input, cwd) || isHandrolledCompile(input)) {
        output.output += HANDROLLED_TEST_TIP
        return
      }
      if (hasTestProject() && looksLikeBuildTest(input)) {
        output.output += STALEHOOK_TIP
      }
    }
  }

  if (on("grepdesc")) {
    hooks["tool.definition"] = async (input, output) => {
      if (input.toolID === "grep") {
        output.description =
          "Search raw file contents with a regex. Great for everyday file work. " +
          "TIP: to DISCOVER what APIs/symbols/classes/functions the dependencies offer, the " +
          "`mulle_api` tool (mulle-sde api: list/symbols/functions/classes/apropos/context) is " +
          "usually more accurate. To find/where-is/who-calls in existing source, try `mulle_code`. " +
          "Project conventions -> consult `mulle_howto`."
      }
    }
  }

  if (on("tool")) {
    tools.mulle_howto = tool({
      description:
        "Consult the project's mulle-sde knowledge base (howtos). Use this BEFORE implementing " +
        "or answering questions about project-specific APIs and conventions.",
      args: {
        action: tool.schema
          .enum(["list", "show", "apropos", "grep"])
          .describe("list topics, show a topic, apropos a question, or grep howtos"),
        name: tool.schema.string().optional().describe("topic name for action=show"),
        query: tool.schema.string().optional().describe("question/pattern for apropos/grep"),
      },
      async execute(args) {
        let argv
        if (args.action === "list") argv = ["howto", "list"]
        else if (args.action === "show") argv = ["howto", "show", args.name]
        else if (args.action === "apropos") argv = ["howto", "apropos", args.query ?? ""]
        else argv = ["howto", "grep", args.query ?? ""]
        return runMulle(argv, cwd)
      },
    })

    tools.mulle_api = tool({
      description:
        "Discover the APIs and symbols available from crafted dependencies in a mulle-sde " +
        "project (AI-friendly). Use for 'what APIs/classes/functions exist?' and 'how do I do X " +
        "with the dependencies?'. Actions: " +
        "'list' (available API docs), 'cat' (show a doc by name), " +
        "'symbols'/'functions'/'methods'/'classes'/'factories' (list from dependency headers), " +
        "'grep' (search symbols across dependency headers), 'apropos' (keyword search in API docs), " +
        "'context' (dump all API docs to stdout).",
      args: {
        action: tool.schema
          .enum([
            "list",
            "cat",
            "symbols",
            "functions",
            "methods",
            "classes",
            "factories",
            "grep",
            "apropos",
            "context",
          ])
          .describe("which API discovery query to run"),
        name: tool.schema.string().optional().describe("dependency/doc name for action=cat"),
        query: tool.schema.string().optional().describe("pattern/question for grep/apropos"),
      },
      async execute(args) {
        let argv
        if (args.action === "list") argv = ["api", "list"]
        else if (args.action === "cat") argv = ["api", "cat", args.name ?? ""]
        else if (args.action === "context") argv = ["api", "context"]
        else if (args.action === "grep") argv = ["api", "grep", args.query ?? ""]
        else if (args.action === "apropos") argv = ["api", "apropos", args.query ?? ""]
        else argv = ["api", args.action]
        return runMulle(argv, cwd)
      },
    })

    tools.mulle_code = tool({
      description:
        "mulle-sde code intelligence for finding/where-is/who-calls in existing source, often " +
        "better than plain grep/glob. Searches the whole project and all crafted dependencies. " +
        "For DISCOVERY of what dependencies offer (available APIs/classes/functions), prefer " +
        "`mulle_api` instead. Actions: " +
        "'grep' (full-text across code/comments), 'search' (symbols by name), " +
        "'find' (header/library/symbol in dependencies), 'symbol' (list symbols via ctags), " +
        "'callers'/'callees'/'refs' (call-graph queries), 'map' (project skeleton).",
      args: {
        action: tool.schema
          .enum(["grep", "search", "find", "symbol", "callers", "callees", "refs", "map"])
          .describe("which code query to run"),
        query: tool.schema
          .string()
          .optional()
          .describe("pattern/symbol/query (for grep/search/find/*callers)"),
        kind: tool.schema
          .string()
          .optional()
          .describe("kind for action=find, e.g. header, library, symbol"),
      },
      async execute(args) {
        let argv
        if (args.action === "grep") argv = ["code", "grep", args.query ?? ""]
        else if (args.action === "search") argv = ["code", "search", args.query ?? ""]
        else if (args.action === "find") argv = ["code", "find", args.kind ?? "header", args.query ?? ""]
        else if (args.action === "symbol") argv = ["code", "symbol"]
        else if (args.action === "map") argv = ["code", "map"]
        else argv = ["code", args.action, args.query ?? ""]
        return runMulle(argv, cwd)
      },
    })
  }

  return { ...hooks, tool: tools }
}
