import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { runCommand } from "citty"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { main } from "./cli.js"
import { outputFolder } from "./register.js"

// The temp app sits inside this package's node_modules, so it resolves the components' dependencies from the
// workspace the way an app resolves them from its own install.
const packageRoot = resolve(import.meta.dirname, "..")
const app = join(packageRoot, "node_modules/.test-apps/app")
const output = join(app, outputFolder)
const snapshot = resolve(packageRoot, "../../../apps/shadcn-sync-example/shadcn-registry.json")
const environment = { CI: process.env.CI, agent: process.env.npm_config_user_agent }
const startDirectory = process.cwd()

function read(path: string) {
  return readFileSync(join(app, path), "utf8")
}

function writeManifest(scripts: Record<string, string>, dependencies: Record<string, string> = {}) {
  writeFileSync(
    join(app, "package.json"),
    JSON.stringify(
      {
        name: "test-app",
        private: true,
        scripts,
        dependencies,
        devDependencies: { "@buildkitgg/shadcn-sync": "workspace:*" }
      },
      null,
      2
    ) + "\n"
  )
}

async function cli(...rawArgs: string[]) {
  const errors: string[] = []
  const logs: string[] = []
  const stderr = vi.spyOn(process.stderr, "write").mockImplementation((chunk) => errors.push(String(chunk)) > 0)
  const stdout = vi.spyOn(process.stdout, "write").mockImplementation((chunk) => logs.push(String(chunk)) > 0)

  process.exitCode = 0

  try {
    await runCommand(main, { rawArgs })
  } finally {
    stderr.mockRestore()
    stdout.mockRestore()
  }

  const failed = process.exitCode === 1

  process.exitCode = 0

  return { failed, errors: errors.join(""), logs: logs.join("") }
}

beforeAll(() => {
  rmSync(app, { recursive: true, force: true })
  mkdirSync(app, { recursive: true })
  copyFileSync(snapshot, join(app, "shadcn-registry.json"))
  writeManifest({ postinstall: "shadcn-sync sync --icons lucide" })
  delete process.env.CI
  process.env.npm_config_user_agent = "pnpm/12.10.1 npm/? node/v24"
  process.chdir(app)
})

beforeEach(() => {
  delete process.env.CI
})

afterAll(() => {
  process.chdir(startDirectory)
  process.env.npm_config_user_agent = environment.agent

  if (environment.CI !== undefined) {
    process.env.CI = environment.CI
  }

  rmSync(app, { recursive: true, force: true })
})

describe("shadcn-sync", () => {
  it("builds the package from the snapshot, registers it and links it", async () => {
    const result = await cli("sync", "--icons", "lucide")

    expect(result.errors).toBe("")
    expect(result.logs).toContain("built 63 components")
    expect(result.logs).toContain("added @buildkitgg/shadcn to package.json")
    expect(JSON.parse(read("package.json")).dependencies).toEqual({ "@buildkitgg/shadcn": `link:${outputFolder}` })
    expect(realpathSync(join(app, "node_modules/@buildkitgg/shadcn"))).toBe(realpathSync(output))

    const manifest = JSON.parse(read(`${outputFolder}/package.json`))

    expect(manifest.name).toBe("@buildkitgg/shadcn")
    expect(manifest.exports["./button"]).toEqual({
      types: "./components/button/index.d.ts",
      import: "./components/button/index.js"
    })
    expect(manifest.peerDependencies["lucide-react"]).toBeDefined()
    expect(read(`${outputFolder}/components/button/index.js`)).toContain('from "../../ui/button.js"')
    expect(read(`${outputFolder}/ui/button.js`)).toContain('import "../components/button/styles.css"')
    expect(read(`${outputFolder}/ui/dialog.js`).startsWith('"use client"')).toBe(true)
    expect(read(`${outputFolder}/components/button/styles.css`)).toContain("@layer utilities.u")
  })

  it("exports the hooks and lib modules, and merges classes through a swappable cn", () => {
    const manifest = JSON.parse(read(`${outputFolder}/package.json`))

    expect(manifest.exports["./lib/utils"]).toEqual({ types: "./lib/utils.d.ts", import: "./lib/utils.js" })
    expect(manifest.exports["./hooks/use-mobile"]).toBeDefined()

    const barrel = read(`${outputFolder}/index.js`)

    expect(barrel).toContain('export { cn, setCn } from "./lib/utils.js"')
    expect(barrel).toContain("useHighlightedCode")
    expect(read(`${outputFolder}/ui/button.js`)).toContain('from "../lib/utils.js"')
    expect(read(`${outputFolder}/lib/utils.js`)).toContain("export function setCn")
    expect(read(`${outputFolder}/lib/highlighter.js`)).toContain('import "./highlighter.css"')
    expect(read(`${outputFolder}/lib/highlighter.css`)).toContain("@layer utilities")
  })

  it("skips a current output and restores a deleted file", async () => {
    expect((await cli("sync", "--icons", "lucide")).logs).toBe("")

    rmSync(join(output, "ui/button.js"))

    expect((await cli("sync", "--icons", "lucide")).logs).toContain("built 63 components")
    expect(existsSync(join(output, "ui/button.js"))).toBe(true)
  })

  it("swaps icons through an adapter with set, from the same snapshot", async () => {
    const before = read("shadcn-registry.json")
    const result = await cli("set", "--icons", "@buildkitgg/shadcn-icons-fluent")

    expect(result.errors).toBe("")
    expect(result.logs).toContain('updated the "postinstall" script')
    expect(result.logs).toContain("no longer use lucide-react")
    expect(JSON.parse(read("package.json")).scripts.postinstall).toBe(
      "shadcn-sync sync --icons @buildkitgg/shadcn-icons-fluent"
    )
    expect(read(`${outputFolder}/ui/dialog.js`)).toContain("@fluentui/react-icons/headless/svg/dismiss")
    expect(read(`${outputFolder}/shared.css`)).toContain(
      '@import "@fluentui/react-icons/headless/styles.css" layer(base);'
    )
    expect(read("shadcn-registry.json")).toBe(before)
  })

  it("runs the installer without questions outside a terminal, keeping the current settings", async () => {
    const result = await cli()

    expect(result.errors).toBe("")
    expect(result.logs).toContain("built 63 components (Base UI, nova, neutral, @buildkitgg/shadcn-icons-fluent icons)")
    expect(result.logs).not.toContain("updated the")
  })

  it("leaves the classes to the app's Tailwind in Tailwind mode", async () => {
    const result = await cli("set", "--css", "tailwind")

    expect(result.errors).toBe("")
    expect(result.logs).toContain('Add @import "@buildkitgg/shadcn/tailwind.css" after @import "tailwindcss"')
    expect(JSON.parse(read("package.json")).scripts.postinstall).toBe(
      "shadcn-sync sync --icons @buildkitgg/shadcn-icons-fluent --css tailwind"
    )

    const manifest = JSON.parse(read(`${outputFolder}/package.json`))

    expect(manifest.exports["./tailwind.css"]).toBe("./tailwind.css")
    expect(manifest.exports["./shared.css"]).toBeUndefined()
    expect(existsSync(join(output, "shared.css"))).toBe(false)
    expect(existsSync(join(output, "components/button/styles.css"))).toBe(false)
    expect(read(`${outputFolder}/ui/button.js`)).not.toContain(".css")

    const stylesheet = read(`${outputFolder}/tailwind.css`)

    expect(stylesheet).toContain('@source "./**/*.js";')
    expect(stylesheet).toContain('@import "@fluentui/react-icons/headless/styles.css" layer(base);')
    expect(stylesheet).toContain("@custom-variant data-open")
    expect(stylesheet).toContain("@theme inline")
    expect(stylesheet).not.toContain('@import "tailwindcss"')
  })

  it("puts a prefix on every class, and merges an app's own classes over them", async () => {
    const result = await cli("set", "--css", "compiled", "--prefix", "ui")

    expect(result.errors).toBe("")
    expect(JSON.parse(read("package.json")).scripts.postinstall).toBe(
      "shadcn-sync sync --icons @buildkitgg/shadcn-icons-fluent --css compiled --prefix ui"
    )
    expect(read(`${outputFolder}/ui/button.js`)).toContain("ui:rounded-[min(var(--ui-radius-md),10px)]")
    // The shadcn CLI's own prefix setting misses these, inside `mergeProps`.
    expect(read(`${outputFolder}/ui/bubble.js`)).toContain('"ui:w-fit ui:max-w-full')
    expect(read(`${outputFolder}/components/button/styles.css`)).toContain(String.raw`.ui\:inline-flex {`)

    const { cn } = await import(pathToFileURL(join(output, "lib/utils.js")).href)

    expect(cn("ui:p-4 ui:flex", { "ui:text-sm": true }, "p-12 card")).toBe("ui:flex ui:text-sm p-12 card")
    expect(cn("ui:hover:bg-muted", "hover:bg-red-500", undefined)).toBe("hover:bg-red-500")
    expect(cn("p-12", "ui:p-4")).toBe("ui:p-4")
    expect(cn("card card", "ui:flex ui:flex")).toBe("card card ui:flex")
    expect(cn()).toBe("")

    expect((await cli("set", "--prefix", "")).errors).toBe("")
    expect(read(`${outputFolder}/ui/button.js`)).toContain('"group/button inline-flex')
  })

  it("stops on icons an adapter doesn't map and keeps the previous output", async () => {
    const adapter = join(app, "node_modules/partial-icons")

    mkdirSync(adapter, { recursive: true })
    writeFileSync(
      join(adapter, "package.json"),
      JSON.stringify({ name: "partial-icons", version: "1.0.0", type: "module", exports: "./index.js" })
    )
    writeFileSync(
      join(adapter, "index.js"),
      'export default { package: "lucide-react", icons: { XIcon: { name: "X", module: "lucide-react" } } }\n'
    )

    const result = await cli("sync", "--icons", "partial-icons")

    expect(result.failed).toBe(true)
    expect(result.errors).toContain('"partial-icons" can\'t map these icons:')
    expect(result.errors).toContain("ChevronDownIcon, used in select")
    expect(result.errors).toContain("Previous output kept.")
    expect(read(`${outputFolder}/ui/dialog.js`)).toContain("@fluentui/react-icons")

    const broken = join(app, "node_modules/broken-icons")

    mkdirSync(broken, { recursive: true })
    writeFileSync(
      join(broken, "package.json"),
      JSON.stringify({ name: "broken-icons", type: "module", main: "index.js" })
    )
    writeFileSync(join(broken, "index.js"), "export default { icons: {} }\n")

    expect((await cli("sync", "--icons", "broken-icons")).errors).toContain("broken-icons isn't an icon adapter")
    expect((await cli("sync", "--icons", "missing-icons")).errors).toContain(
      "missing-icons isn't installed. Add it to this app's devDependencies"
    )
  })

  it("prints the install command when set needs a package the app doesn't have", async () => {
    const result = await cli("set", "--icons", "phosphor")

    expect(result.failed).toBe(true)
    expect(result.errors).toContain("@phosphor-icons/react isn't installed.")
    expect(result.errors).toContain("pnpm add @phosphor-icons/react")
  })

  it("refuses a hand-edited snapshot", async () => {
    const original = read("shadcn-registry.json")

    writeFileSync(join(app, "shadcn-registry.json"), original.replace('"oklch(1 0 0)"', '"oklch(0.9 0 0)"'))

    const result = await cli("sync")

    writeFileSync(join(app, "shadcn-registry.json"), original)
    expect(result.errors).toContain("shadcn-registry.json was edited by hand.")
  })

  it("fails in CI instead of fetching or editing package.json", async () => {
    process.env.CI = "true"

    expect((await cli("sync", "--style", "vega")).errors).toContain(
      "shadcn-registry.json is missing or doesn't match --base base, --style vega and --theme neutral, and CI is set."
    )

    writeManifest({ postinstall: "shadcn-sync sync" })

    expect((await cli("sync")).errors).toContain("@buildkitgg/shadcn is missing from package.json, and CI is set.")
  })

  it("explains a missing sync script and a bad flag", async () => {
    writeManifest({ build: "vite build" }, { "@buildkitgg/shadcn": `link:${outputFolder}` })

    expect((await cli("update")).errors).toContain("no script that runs shadcn-sync sync")
    expect((await cli("sync", "--base", "mui")).errors).toContain("--base mui isn't valid. Use radix, base, or aria.")
  })
})
