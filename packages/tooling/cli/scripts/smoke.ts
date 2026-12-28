import { spawn } from "node:child_process"
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { availableParallelism, tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { z } from "zod"

// pnpm --filter @buildkitgg/cli test:smoke [--case <name>,...] [--out <folder>] [--list]
// Generates Buildkit apps with the built CLI, then installs, checks, lints, formats, builds, type-checks and tests each one.
// The Buildkit packages come from tarballs packed from this checkout, so each app installs what npm would ship.
// Build first: pnpm exec vp run --cache --filter @buildkitgg/cli... build

function print(line: string) {
  process.stdout.write(`${line}\n`)
}

interface SmokeCase {
  name: string
  /** `buildkit create` arguments after the folder. */
  create: string[]
  /** Later `buildkit` commands run in the app, such as `add i18n`. */
  after: string[][]
  /** Package scripts to run after the standard checks. */
  scripts: string[]
  /**
   * The first install fetches shadcn's registry and writes a snapshot, as on a developer's machine. The case then
   * installs again from nothing the way the app's own CI does, from the snapshot and the lockfile.
   */
  fetchesRegistry?: boolean
  /** Server-rendered pages to request from the built server, and text each must contain. */
  probes?: { path: string; headers?: Record<string, string>; status: number; contains?: string }[]
  /** Why the case can't run yet. */
  skip?: string
}

const cases: SmokeCase[] = [
  {
    name: "ssr",
    create: ["--mode", "ssr", "--urls", "dev-domains"],
    after: [],
    scripts: [],
    probes: [
      { path: "/", status: 200, contains: '<html lang="en">' },
      { path: "/missing", status: 404, contains: "Page not found" }
    ]
  },
  { name: "spa", create: ["--mode", "spa"], after: [], scripts: [] },
  {
    name: "ssr-i18n",
    create: ["--mode", "ssr", "--with", "i18n", "--set", "i18n.locales=en,fr"],
    after: [],
    scripts: ["i18n:check"],
    probes: [
      { path: "/", status: 200, contains: '<html lang="en" dir="ltr">' },
      { path: "/fr", status: 200, contains: '<html lang="fr" dir="ltr">' },
      { path: "/", headers: { "accept-language": "fr-CA,fr;q=0.9" }, status: 307 }
    ]
  },
  { name: "spa-add-i18n", create: ["--mode", "spa"], after: [["add", "i18n"]], scripts: ["i18n:check"] },
  {
    name: "ssr-shadcn",
    create: ["--mode", "ssr", "--ui", "shadcn"],
    after: [],
    scripts: [],
    fetchesRegistry: true,
    probes: [
      { path: "/", status: 200, contains: '<link rel="stylesheet" href="/assets/shadcn-' },
      { path: "/example-form", status: 200, contains: 'data-slot="field"' },
      // The theme script runs before the page's content.
      { path: "/example-form", status: 200, contains: "<body><script>" }
    ]
  },
  {
    name: "spa-add-shadcn",
    create: ["--mode", "spa", "--with", "i18n"],
    after: [["add", "shadcn", "--set", "shadcn.forms=react-hook-form"]],
    scripts: ["i18n:check"],
    fetchesRegistry: true
  },
  {
    name: "ssr-fluentui",
    create: ["--mode", "ssr", "--ui", "fluentui", "--with", "i18n", "--set", "i18n.locales=en,ar"],
    after: [],
    scripts: ["i18n:check"],
    probes: [
      { path: "/", status: 200, contains: '<html lang="en" dir="ltr">' },
      { path: "/example-form", status: 200, contains: 'data-make-styles-rehydration="true"' },
      { path: "/ar/example-form", status: 200, contains: '<div dir="rtl"' },
      { path: "/example-form", status: 200, contains: "html.dark [data-page-theme]{--" }
    ]
  },
  {
    name: "spa-fluentui-hook-form",
    create: ["--mode", "spa", "--ui", "fluentui", "--set", "fluentui.forms=react-hook-form"],
    after: [],
    scripts: []
  }
]

const { values: flags } = parseArgs({
  options: {
    case: { type: "string", multiple: true, default: [] },
    out: { type: "string" },
    list: { type: "boolean", default: false }
  }
})

const wanted = flags.case.flatMap((entry) => entry.split(",")).filter(Boolean)
const selected = cases.filter((entry) => wanted.length === 0 || wanted.includes(entry.name))

if (selected.length === 0) {
  throw new Error(`No smoke case is named ${wanted.join(", ")}. Cases: ${cases.map((entry) => entry.name).join(", ")}.`)
}

if (flags.list) {
  for (const entry of selected) {
    print(
      `${entry.name.padEnd(14)} buildkit create app ${entry.create.join(" ")}${entry.skip ? ` (skipped: ${entry.skip})` : ""}`
    )
  }

  process.exit(0)
}

const cliFolder = fileURLToPath(new URL("../", import.meta.url))
const packages = resolve(cliFolder, "../..")
const bin = join(cliFolder, "dist/bin.js")

if (!existsSync(bin)) {
  throw new Error("Build the CLI first: pnpm exec vp run --cache --filter @buildkitgg/cli... build")
}

const pnpmScript = process.env.npm_execpath

if (!pnpmScript) {
  throw new Error("Run the smoke test through pnpm: pnpm --filter @buildkitgg/cli test:smoke")
}

const outRoot = resolve(flags.out ?? join(tmpdir(), "buildkit-smoke"))

mkdirSync(outRoot, { recursive: true })

const work = mkdtempSync(join(outRoot, "run-"))

/** Runs a command and resolves with its output, or rejects with the output when it fails. `ci` is what `CI` is set to. */
function run(label: string, executable: string, args: string[], cwd: string, log: string[], ci = "1"): Promise<string> {
  return new Promise((done, fail) => {
    const child = spawn(executable, args, { cwd, windowsHide: true, env: { ...process.env, CI: ci } })
    let output = ""
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (output += chunk))
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (output += chunk))
    const timer = setTimeout(() => child.kill(), 600_000)
    child.on("error", (error) => {
      clearTimeout(timer)
      fail(new Error(`${label} failed to start: ${error.message}`))
    })
    child.on("close", (status) => {
      clearTimeout(timer)
      log.push(`$ ${label}\n${output}`)

      if (status === 0) {
        done(output)
      } else {
        fail(new Error(`${label} exited with ${status}:\n${output}`))
      }
    })
  })
}

function pnpm(args: string[], cwd: string, log: string[], ci?: string): Promise<string> {
  const script = pnpmScript ?? ""

  return /\.[cm]?js$/.test(script)
    ? run(`pnpm ${args.join(" ")}`, process.execPath, [script, ...args], cwd, log, ci)
    : run(`pnpm ${args.join(" ")}`, script, args, cwd, log, ci)
}

// Pack the Buildkit packages the apps depend on, as npm would ship them. Packing builds each one, so a package comes in a
// later group than those it imports, and each group packs together.
const tarballs = join(work, "packages")

mkdirSync(tarballs)

const packed: Record<string, string> = {}

const manifest = z.object({ name: z.string(), version: z.string() })

async function pack(folder: string): Promise<void> {
  const source = join(packages, folder)
  const { name, version } = manifest.parse(JSON.parse(readFileSync(join(source, "package.json"), "utf8")))
  await pnpm(["pack", "--pack-destination", tarballs], source, [])
  const file = join(tarballs, `${name.replace("@", "").replace("/", "-")}-${version}.tgz`)

  if (!existsSync(file)) {
    throw new Error(`pnpm pack wrote no tarball for ${name}.`)
  }

  packed[name] = file
}

for (const group of [
  [
    "tooling/scaffolder",
    "tooling/dev-domains",
    "tooling/oxlint-plugin-anti-slop",
    "core/typescript-utils",
    "core/theme-core",
    "core/modal-core",
    "core/alert-core"
  ],
  [
    "tooling/catalog",
    "tooling/oxlint-config",
    "shadcn/shadcn-sync",
    "shadcn/shadcn-form-controls",
    "fluentui/fluentui-form-controls",
    "react/react-theme",
    "react/react-modals",
    "react/react-alerts"
  ],
  [
    "tooling/cli",
    "shadcn/shadcn-tanstack-form",
    "shadcn/shadcn-react-hook-form",
    "shadcn/shadcn-theme",
    "shadcn/shadcn-modals-manager",
    "shadcn/shadcn-alerts-manager"
  ],
  [
    "fluentui/fluentui-tanstack-form",
    "fluentui/fluentui-react-hook-form",
    "fluentui/fluentui-theme",
    "fluentui/fluentui-modals-manager",
    "fluentui/fluentui-alerts-manager"
  ]
]) {
  await Promise.all(group.map((folder) => pack(folder)))
}

const overrides = [
  "",
  "# Added by Buildkit's smoke test: the Buildkit packages packed from the checkout under test.",
  "overrides:",
  ...Object.entries(packed).map(
    ([name, path]) => `  "${name}": ${JSON.stringify(`file:${path.replaceAll("\\", "/")}`)}`
  ),
  ""
].join("\n")

interface Result {
  name: string
  status: "passed" | "failed" | "skipped"
  detail: string
  seconds: number
}

async function check(entry: SmokeCase): Promise<Result> {
  if (entry.skip) {
    return { name: entry.name, status: "skipped", detail: entry.skip, seconds: 0 }
  }

  const started = performance.now()
  const project = join(work, entry.name)
  const log: string[] = []
  const steps: string[] = []

  const buildkit = (args: string[], cwd: string) =>
    run(`buildkit ${args.join(" ")}`, process.execPath, [bin, ...args, "--yes", "--json"], cwd, log)

  try {
    await buildkit(["create", "app", project, "--name", entry.name, ...entry.create], work)

    for (const args of entry.after) {
      await buildkit([...args, "--cwd", project], work)
    }

    steps.push("generate")
    appendFileSync(join(project, "pnpm-workspace.yaml"), overrides)
    // With CI set, shadcn-sync refuses to fetch the registry.
    await pnpm(["install"], project, log, entry.fetchesRegistry ? "" : "1")
    // The overrides are the harness's own lines, so they follow the app's formatter like the rest.
    await pnpm(["exec", "oxfmt", "pnpm-workspace.yaml"], project, log)
    steps.push("install")

    if (entry.fetchesRegistry) {
      rmSync(join(project, "node_modules"), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
      await pnpm(["install", "--frozen-lockfile"], project, log)
      steps.push("install as CI does")
    }

    for (const script of ["buildkit check", "lint", "format:check", "build", "typecheck", "test", ...entry.scripts]) {
      await pnpm(script.split(" "), project, log)
      steps.push(script)
    }

    if (entry.probes) {
      await run(
        "probe the built server",
        process.execPath,
        ["--input-type=module", "-e", probe(entry.probes)],
        project,
        log
      )
      steps.push(`${entry.probes.length} server requests`)
    }

    return { name: entry.name, status: "passed", detail: steps.join(", "), seconds: elapsed(started) }
  } catch (error) {
    writeFileSync(join(project, "smoke.log"), log.join("\n"))
    const message = error instanceof Error ? error.message : String(error)

    return {
      name: entry.name,
      status: "failed",
      detail: `after ${steps.join(", ") || "nothing"}: ${message.split("\n").slice(0, 60).join("\n")}`,
      seconds: elapsed(started)
    }
  }
}

/** A script that requests pages from the built server's fetch handler, the way a Worker or Node host would. */
function probe(probes: NonNullable<SmokeCase["probes"]>): string {
  return `
    const { default: server } = await import("./dist/server/server.js")
    for (const probe of ${JSON.stringify(probes)}) {
      const response = await server.fetch(new Request("http://localhost" + probe.path, { headers: probe.headers }))
      const html = await response.text()
      if (response.status !== probe.status || (probe.contains && !html.includes(probe.contains))) {
        throw new Error(probe.path + " answered " + response.status + ": " + html.slice(0, 400))
      }
    }
  `
}

function elapsed(since: number): number {
  return Math.round((performance.now() - since) / 1000)
}

print(`Smoke-testing ${selected.length} case(s) in ${work}`)

const results: Result[] = []
const waiting = [...selected]

/** Checks the cases that are waiting, one after another. */
async function checkWaiting(): Promise<void> {
  for (let entry = waiting.shift(); entry; entry = waiting.shift()) {
    const result = await check(entry)
    results.push(result)
    print(`${result.status.padEnd(8)} ${result.name} (${result.seconds}s): ${result.detail}`)
  }
}

// Each case has its own folder, so a few run at once: two on a CI machine, and four at most.
const jobs = Math.min(4, Math.max(2, Math.floor(availableParallelism() / 4)))

await Promise.all(Array.from({ length: jobs }, () => checkWaiting()))

writeFileSync(join(work, "results.json"), `${JSON.stringify(results, null, 2)}\n`)

const failed = results.filter((result) => result.status === "failed")

print(
  `${results.filter((result) => result.status === "passed").length} passed, ${failed.length} failed, ${results.filter((result) => result.status === "skipped").length} skipped.`
)

if (failed.length > 0) {
  process.exitCode = 1
}
