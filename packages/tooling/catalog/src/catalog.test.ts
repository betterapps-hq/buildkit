import { checkCatalog, describeCatalog, type Plan } from "@buildkitgg/scaffolder"
import { describe, expect, it } from "vite-plus/test"
import { catalog } from "./catalog.js"
import { settings } from "./settings.js"
import {
  addRequest,
  applied,
  initRequest,
  paths,
  planProject,
  previousCatalog,
  upgradedRouterLine,
  written
} from "./testing/plan.js"
import { catalogVersion } from "./version.js"

const generated = {
  config: "src/generated/buildkit/config.ts",
  client: "src/generated/buildkit/client.ts",
  server: "src/generated/buildkit/server.ts"
}

async function init(answers: Parameters<typeof initRequest>[0] = {}): Promise<Plan> {
  const planned = await planProject({}, initRequest(answers))
  expect(planned.error).toBeUndefined()
  expect(planned.decisions).toEqual([])
  expect(planned.status).toBe("planned")

  return planned
}

function packageJson(planned: Plan): { dependencies: Record<string, string>; devDependencies: Record<string, string> } {
  return JSON.parse(written(planned, "package.json"))
}

describe("the catalog", () => {
  it("plans every pair of answers for each template and mode, and the preset", () => {
    expect(checkCatalog(catalog, { matrix: true })).toEqual([])
  })

  it("is versioned by its own package.json and pins every package to one version", () => {
    expect(catalog.version).toBe(catalogVersion)
    expect(catalog.versions?.["@buildkitgg/cli"]).toBe(catalogVersion)
    const loose = Object.entries(catalog.versions ?? {}).filter(([, version]) => !/^\d+\.\d+\.\d+$/.test(version))
    expect(loose).toEqual([])
  })

  it("asks about a UI library, then localization, then a local URL", () => {
    const [template] = describeCatalog(catalog).templates
    expect(template?.id).toBe("app")
    expect(template?.questionsByMode.ssr?.map((question) => question.id)).toEqual(["ui", "i18n", "urls"])
    expect(template?.required.map((addon) => addon.id)).toEqual(["@buildkit/ci"])
    expect(template?.questionsByMode.ssr?.[0]?.choices).toEqual([
      {
        id: "@buildkit/shadcn",
        label: "shadcn",
        hint: "Components on Base UI, with Tailwind CSS"
      },
      {
        id: "@buildkit/fluentui",
        label: "Fluent UI",
        hint: "Microsoft's Fluent UI v9 components"
      }
    ])
    expect(template?.questionsByMode.ssr?.[1]?.choices).toEqual([
      { id: "@buildkit/i18n", label: "Localization", hint: "Lingui, with locale detection and localized URLs" }
    ])
  })

  it("describes the app template for a gallery", () => {
    const [template] = describeCatalog(catalog).templates
    expect(template?.gallery.tags).toEqual(["react", "tanstack-start", "ssr", "spa"])
    expect(template?.gallery.stack).toEqual(["CI"])
    expect(template?.gallery.links?.docs).toMatch(/^https:\/\/github\.com\/betterapps-hq\/buildkit\//)
  })

  it("installs with pnpm and generates the route tree as setup steps", async () => {
    expect(settings.setup).toEqual({ packageManager: "pnpm" })
    const commands = (await init()).commands.map(({ run, when, setup }) => ({ run, when, setup }))
    expect(commands).toEqual([
      { run: "pnpm install", when: "after-apply", setup: true },
      { run: "pnpm build", when: "after-install", setup: true }
    ])
  })
})

describe("the TanStack Start target", () => {
  it("writes Start's CSRF check first in src/start.ts, then the request middleware point", async () => {
    const start = written(await init(), "src/start.ts")
    const csrf = start.indexOf('createCsrfMiddleware({ filter: ({ handlerType }) => handlerType === "serverFn" })')
    expect(csrf).toBeGreaterThan(-1)
    expect(start.indexOf("...requestMiddleware.pre")).toBeGreaterThan(csrf)
  })

  it("puts the framework band of vite.plugins before tanstackStart()", async () => {
    for (const mode of ["ssr", "spa"]) {
      const config = written(await init({ mode }), "vite.config.ts")
      const framework = config.indexOf("...vitePlugins.framework")
      expect(framework).toBeGreaterThan(config.indexOf("...vitePlugins.pre"))
      expect(config.indexOf("tanstackStart(")).toBeGreaterThan(framework)
      expect(config.indexOf("...vitePlugins.post")).toBeGreaterThan(config.indexOf("react({ compiler: true })"))
    }
  })

  it("prerenders the SPA shell at /index.html", async () => {
    expect(written(await init({ mode: "spa" }), "vite.config.ts")).toContain(
      'spa: { enabled: true, prerender: { outputPath: "/index.html" } }'
    )
    expect(written(await init({ mode: "ssr" }), "vite.config.ts")).not.toContain("spa:")
  })

  it("wires every point at init, so adding an add-on only changes generated files", async () => {
    const planned = await init()
    expect(written(planned, generated.config)).toContain("export const vitePlugins = {")
    expect(written(planned, generated.server)).toContain("export const requestMiddleware = {")
    const client = written(planned, generated.client)

    for (const name of [
      "appProviders",
      "appBootstrap",
      "routerWrappers",
      "routerRewrite",
      "htmlAttributes",
      "stylesheets"
    ]) {
      expect(client).toContain(`export const ${name} =`)
    }

    expect(written(planned, "src/router.tsx")).toContain("rewrite: routerRewrite")
    expect(written(planned, "src/routes/__root.tsx")).toContain("htmlAttributes ?? useDefaultHtmlAttributes")
    expect(written(planned, "src/routes/__root.tsx")).toContain("...stylesheets.post, styles]")
    expect(written(planned, "src/client.tsx")).toContain("...appBootstrap.pre")
  })

  it("names no cloud and writes no cloud config", async () => {
    for (const planned of [await init(), await init({ mode: "spa" })]) {
      expect(paths(planned).filter((path) => /wrangler|cloudflare/i.test(path))).toEqual([])

      const naming = planned.operations.filter((operation) =>
        /wrangler|cloudflare|\bD1\b/i.test(operation.content ?? "")
      )

      expect(naming.map((operation) => operation.path)).toEqual([])
    }
  })

  it("pins the CLI exactly so pnpm buildkit runs the version that made the app, and the rest with caret", async () => {
    const { dependencies, devDependencies } = packageJson(await init())
    expect(devDependencies["@buildkitgg/cli"]).toBe(catalogVersion)
    expect(dependencies["@tanstack/react-start"]).toBe(`^${catalog.versions?.["@tanstack/react-start"]}`)
    expect(devDependencies.vite).toBe(`^${catalog.versions?.vite}`)
  })

  it("runs Buildkit's checks in CI, and formats every file but the generated ones", async () => {
    const planned = await init({ questions: { i18n: ["@buildkit/i18n"] } })
    const workflow = written(planned, ".github/workflows/ci.yml")

    for (const run of [
      "pnpm buildkit check",
      "pnpm lint",
      "pnpm format:check",
      "pnpm build",
      "pnpm typecheck",
      "pnpm test"
    ]) {
      expect(workflow).toContain(`run: ${run}`)
    }

    const formatter = JSON.parse(written(planned, ".oxfmtrc.json"))
    expect(formatter.printWidth).toBe(settings.printWidth)
    expect(formatter.ignorePatterns).toEqual(
      expect.arrayContaining(["src/generated/buildkit/**", "src/routeTree.gen.ts"])
    )
    expect(formatter.ignorePatterns).not.toEqual(expect.arrayContaining(["buildkit.jsonc"]))
    expect(formatter.ignorePatterns).not.toEqual(expect.arrayContaining(["package.json"]))
    expect(formatter.ignorePatterns).not.toEqual(expect.arrayContaining(["tsconfig.json"]))
    // The engine lays these out as the formatter does: short lists on one line, package.json as JSON.stringify writes it.
    expect(written(planned, "tsconfig.json")).toContain(
      '"include": ["src", "vite.config.ts", "vitest.config.ts", "oxlint.config.ts", "lingui.config.ts"]'
    )
    expect(written(planned, "package.json")).toBe(
      `${JSON.stringify(JSON.parse(written(planned, "package.json")), null, 2)}\n`
    )
  })
})

describe("the tools every app starts with", () => {
  it("lints with Buildkit's rules, and leaves the generated files out", async () => {
    const planned = await init()
    const config = written(planned, "oxlint.config.ts")

    expect(config).toContain('import base from "@buildkitgg/oxlint-config/base"')
    expect(config).toContain("extends: [base]")
    expect(config).toContain('"src/generated/buildkit/**", "src/routeTree.gen.ts"')
    expect(packageJson(planned).devDependencies["@buildkitgg/oxlint-config"]).toBeDefined()
  })

  it("installs the utilities and turns on their stricter built-in types", async () => {
    const planned = await init()

    expect(packageJson(planned).dependencies["@buildkitgg/typescript-utils"]).toBeDefined()
    expect(JSON.parse(written(planned, "tsconfig.json")).compilerOptions.types).toContain(
      "@buildkitgg/typescript-utils/reset"
    )
  })

  it("compiles tests with the add-ons' plugins, so translated text works in them", async () => {
    const config = written(await init(), "vitest.config.ts")

    expect(config).toContain("plugins: [...vitePlugins.pre, react({ compiler: true })]")
  })
})

describe("the UI libraries", () => {
  const libraries = [
    { library: "shadcn", addon: "@buildkit/shadcn" },
    { library: "fluentui", addon: "@buildkit/fluentui" }
  ]

  const uiPaths = ["provider.tsx", "theme.ts", "theme-select.tsx", "modals.ts", "alerts.ts"].map(
    (name) => `src/ui/${name}`
  )

  it.each(libraries)("gives an app with $library themes, dialogs and alerts", async ({ library, addon }) => {
    for (const mode of ["ssr", "spa"]) {
      const planned = await init({ mode, questions: { ui: [addon] } })
      const { dependencies } = packageJson(planned)

      for (const name of ["theme", "modals-manager", "alerts-manager"]) {
        const dependency = `@buildkitgg/${library}-${name}`
        expect(dependencies[dependency]).toBe(`^${catalog.versions?.[dependency]}`)
      }

      expect(paths(planned)).toEqual(expect.arrayContaining(uiPaths))
      expect(written(planned, generated.client)).toContain(`framework: [appProvidersById["${addon}/ui"]]`)
    }
  })

  it.each(libraries)("uses the form library you choose with $library", async ({ library, addon }) => {
    const questions = { ui: [addon] }
    const tanstack = await init({ questions })
    const hookForm = await init({ questions, options: { [addon]: { forms: "react-hook-form" } } })

    expect(packageJson(tanstack).dependencies).toHaveProperty([`@buildkitgg/${library}-tanstack-form`])
    expect(packageJson(tanstack).dependencies).not.toHaveProperty("react-hook-form")
    expect(written(tanstack, "src/routes/example-form.tsx")).toContain('from "@tanstack/react-form"')

    expect(packageJson(hookForm).dependencies).toHaveProperty([`@buildkitgg/${library}-react-hook-form`])
    expect(packageJson(hookForm).dependencies).not.toHaveProperty(["@tanstack/react-form"])
    expect(written(hookForm, "src/routes/example-form.tsx")).toContain('from "react-hook-form"')
  })
})

describe("the local URL add-on", () => {
  it("adds its own script and leaves pnpm dev alone", async () => {
    const planned = await init({ questions: { urls: ["@buildkit/dev-domains"] } })
    const { scripts } = JSON.parse(written(planned, "package.json"))

    expect(scripts.dev).toBe("vite dev")
    expect(scripts["dev:url"]).toBe("dev-domains run app")
    expect(JSON.parse(written(await init(), "package.json")).scripts).not.toHaveProperty(["dev:url"])
  })
})

describe("the localization add-on", () => {
  const options = { "@buildkit/i18n": { locales: ["en", "fr"] } }

  it("detects the locale per request in middleware on a server-rendered app", async () => {
    const planned = await init({ questions: { i18n: ["@buildkit/i18n"] }, options })
    expect(written(planned, "src/i18n/locales.ts")).toContain('export const locales = ["en", "fr"] as const')
    expect(written(planned, "src/i18n/server.ts")).toContain('createMiddleware({ type: "request" })')
    expect(written(planned, generated.server)).toContain('"@buildkit/i18n/locale": localeMiddleware')
    expect(written(planned, generated.client)).toContain("export const routerRewrite = localeRewrite")
    expect(written(planned, generated.client)).toContain("export const htmlAttributes = useLocaleAttributes")
    expect(written(planned, generated.config)).toContain('lingui({"macroTransform":true})')
    expect(written(planned, generated.config)).toContain('pre: [vitePluginsById["@buildkit/i18n/lingui"]]')
    expect(paths(planned)).toEqual(expect.arrayContaining(["src/locales/en.po", "src/locales/fr.po"]))
    expect(paths(planned)).not.toContain("src/i18n/browser.ts")
    const steps = [...written(planned, ".github/workflows/ci.yml").matchAll(/- id: (\S+)/g)].map((found) => found[1])
    expect(steps.slice(steps.indexOf("format"))).toEqual(["format", "translations", "build", "typecheck", "test"])
  })

  it("detects the locale in the browser before the first render on a single-page app", async () => {
    const planned = await init({ mode: "spa", questions: { i18n: ["@buildkit/i18n"] }, options })
    expect(written(planned, generated.client)).toContain('"@buildkit/i18n/locale": bootstrapLocale')
    expect(written(planned, generated.server)).not.toContain("localeMiddleware")
    expect(written(planned, "src/i18n/router.tsx")).toContain("browserI18n")
    expect(paths(planned)).not.toContain("src/i18n/server.ts")
  })

  it("imports app modules without their extensions, so the app type-checks without allowImportingTsExtensions", async () => {
    for (const mode of ["ssr", "spa"]) {
      const planned = await init({ mode, questions: { i18n: ["@buildkit/i18n"] }, options })

      const imports = [generated.client, generated.server, "vite.config.ts", "lingui.config.ts"].flatMap((path) =>
        [...written(planned, path).matchAll(/from "(\.{1,2}\/[^"]+)"/g)].map((found) => found[1])
      )

      expect(imports).toContain("../../i18n/router")
      expect(imports.filter((specifier) => /\.tsx?$/.test(specifier ?? ""))).toEqual([])
      expect(JSON.parse(written(planned, "tsconfig.json")).compilerOptions).not.toHaveProperty(
        "allowImportingTsExtensions"
      )
    }
  })

  it("leaves URLs alone without localizedUrls, and refuses locale tags that aren't safe file names", async () => {
    const plain = await init({
      questions: { i18n: ["@buildkit/i18n"] },
      options: { "@buildkit/i18n": { localizedUrls: false } }
    })

    expect(paths(plain)).not.toContain("src/i18n/rewrite.ts")
    expect(written(plain, generated.client)).toContain("export const routerRewrite = undefined")

    const unsafe = await planProject(
      {},
      initRequest({ questions: { i18n: ["@buildkit/i18n"] }, options: { "@buildkit/i18n": { locales: ["../x"] } } })
    )

    expect(unsafe.error?.code).toBe("E_INVALID_OPTIONS")

    // A localized URL has to set the locale, so URL detection can't be left out while URLs are localized.
    const ignored = await planProject(
      {},
      initRequest({ questions: { i18n: ["@buildkit/i18n"] }, options: { "@buildkit/i18n": { detection: ["cookie"] } } })
    )

    expect(ignored.error).toMatchObject({ code: "E_INVALID_OPTIONS", message: expect.stringContaining('"url"') })

    const cookieOnly = await init({
      questions: { i18n: ["@buildkit/i18n"] },
      options: { "@buildkit/i18n": { detection: ["cookie"], localizedUrls: false } }
    })

    expect(cookieOnly.status).toBe("planned")
  })

  it("activates the locale a client-side navigation lands on, in both render models", async () => {
    for (const mode of ["ssr", "spa"]) {
      const planned = await init({ mode, questions: { i18n: ["@buildkit/i18n"] } })
      expect(paths(planned)).toContain("src/i18n/navigation.ts")
      expect(written(planned, "src/i18n/router.tsx")).toContain("followLocale(router, i18n)")
      // The source locale's messages come with the app's code, for when another locale's catalog doesn't load, and
      // every other catalog is its own chunk.
      const catalogs = written(planned, "src/i18n/catalogs.ts")
      expect(catalogs).toContain('import { messages as sourceMessages } from "../locales/en.po"')
      expect(catalogs).toContain('import.meta.glob<{ messages: Messages }>(["../locales/*.po", "!../locales/en.po"])')
      expect(paths(planned)).toContain("src/i18n/po.d.ts")
    }
  })

  it("adds to an app later without touching its starter files", async () => {
    const project = applied({}, await init())
    const edited = { ...project, "src/router.tsx": `${project["src/router.tsx"]}\n// mine\n` }
    const planned = await planProject(edited, addRequest(["i18n"]))
    expect(planned.status).toBe("planned")

    const changed = planned.operations.filter(
      (operation) => operation.class === "seed" && operation.action !== "create"
    )

    expect(changed).toEqual([])
    expect(written(planned, generated.client)).toContain("withI18n")
  })
})

describe("the shadcn add-on", () => {
  const questions = { ui: ["@buildkit/shadcn"] }

  it("builds the components on install, from a package the first install already records", async () => {
    const planned = await init({ questions })
    const { dependencies, devDependencies } = packageJson(planned)

    expect(dependencies["@buildkitgg/shadcn"]).toBe("link:node_modules/.buildkit/shadcn")
    expect(dependencies["@buildkitgg/shadcn-tanstack-form"]).toBe(
      `^${catalog.versions?.["@buildkitgg/shadcn-tanstack-form"]}`
    )
    expect(devDependencies["@buildkitgg/shadcn-sync"]).toBe(`^${catalog.versions?.["@buildkitgg/shadcn-sync"]}`)
    expect(JSON.parse(written(planned, "package.json")).scripts.postinstall).toBe(
      "shadcn-sync sync --base base --icons lucide --style nova --theme neutral --css tailwind"
    )
  })

  it("runs Tailwind and links the components' stylesheet before the app's own, in both modes", async () => {
    for (const mode of ["ssr", "spa"]) {
      const planned = await init({ mode, questions })

      expect(written(planned, generated.config)).toContain('import vite from "@tailwindcss/vite"')
      expect(written(planned, generated.config)).toContain('pre: [vitePluginsById["@buildkit/shadcn/tailwind"]]')
      expect(written(planned, generated.client)).toContain('import shadcn from "../../styles/shadcn.css?url"')
      expect(written(planned, generated.client)).toContain('framework: [stylesheetsById["@buildkit/shadcn/shadcn"]]')
      expect(paths(planned)).toEqual(expect.arrayContaining(["src/styles/shadcn.css", "src/routes/example-form.tsx"]))
    }
  })

  it("keeps the registry snapshot out of formatting and diffs", async () => {
    const planned = await init({ questions })

    expect(JSON.parse(written(planned, ".oxfmtrc.json")).ignorePatterns).toContain("shadcn-registry.json")
    expect(written(planned, ".gitattributes")).toContain("shadcn-registry.json linguist-generated")
    expect(written(await init(), ".gitattributes")).not.toContain("shadcn-registry.json")
  })

  it("adds to an app later without touching its starter files", async () => {
    const planned = await planProject(applied({}, await init()), addRequest(["shadcn"]))

    const changed = planned.operations.filter(
      (operation) => operation.class === "seed" && operation.action !== "create"
    )

    expect(planned.status).toBe("planned")
    expect(changed).toEqual([])
  })
})

describe("the Fluent UI add-on", () => {
  const questions = { ui: ["@buildkit/fluentui"] }

  it("installs the components with the form fields and the controls they need", async () => {
    const { dependencies } = packageJson(await init({ questions }))

    for (const name of [
      "@buildkitgg/fluentui-tanstack-form",
      "@fluentui/react-components",
      "@fluentui/react-datepicker-compat",
      "@fluentui/react-timepicker-compat",
      "@tanstack/react-form"
    ]) {
      expect(dependencies[name]).toBe(`^${catalog.versions?.[name]}`)
    }
  })

  it("links its stylesheet and writes a sample form, in both modes", async () => {
    for (const mode of ["ssr", "spa"]) {
      const planned = await init({ mode, questions })

      expect(written(planned, generated.client)).toContain('from "../../styles/fluentui.css?url"')
      expect(paths(planned)).toEqual(expect.arrayContaining(["src/styles/fluentui.css", "src/routes/example-form.tsx"]))
    }
  })

  it("sends each page's styles from the server, which a single-page app has no need for", async () => {
    const server = await init({ mode: "ssr", questions })

    expect(written(server, generated.server)).toContain('requestMiddlewareById["@buildkit/fluentui/styles"]')
    expect(written(server, generated.client)).toContain('pre: [appProvidersById["@buildkit/fluentui/renderer"]]')

    const browser = await init({ mode: "spa", questions })

    expect(written(browser, generated.server)).not.toContain("fluentui")
    expect(paths(browser)).not.toEqual(expect.arrayContaining(["src/ui/server.ts"]))
    expect(paths(browser)).not.toEqual(expect.arrayContaining(["src/ui/renderer.tsx"]))
  })

  it("follows the locale's direction when localization is added later", async () => {
    const project = applied({}, await init({ questions }))
    expect(project["src/ui/provider.tsx"]).not.toContain("dir=")

    const planned = await planProject(project, addRequest(["i18n"]))

    expect(planned.status).toBe("planned")
    expect(written(planned, "src/ui/provider.tsx")).toContain("dir={dir}")
  })

  it("adds to an app later without touching its starter files", async () => {
    const planned = await planProject(applied({}, await init()), addRequest(["fluentui"]))

    const changed = planned.operations.filter(
      (operation) => operation.class === "seed" && operation.action !== "create"
    )

    expect(planned.status).toBe("planned")
    expect(changed).toEqual([])
  })

  it("replaces shadcn only when asked, and keeps the sample form as yours", async () => {
    const project = applied({}, await init({ questions: { ui: ["@buildkit/shadcn"] } }))
    const asked = await planProject(project, addRequest(["fluentui"]))

    expect(asked.status).toBe("needs-decision")
    expect(asked.decisions.map((decision) => decision.message)).toEqual([
      "shadcn is your UI library. Replace it with Fluent UI?"
    ])

    const swapped = await planProject(project, {
      intent: { command: "add", addons: ["fluentui"], replace: ["shadcn"], options: {} }
    })

    const next = applied(project, swapped)

    expect(next["src/styles/shadcn.css"]).toBeUndefined()
    // Pages import the theme, dialogs and alerts from the same files whichever library the app uses.
    expect(next["src/ui/modals.ts"]).toContain("@buildkitgg/fluentui-modals-manager")
    expect(next["src/routes/example-form.tsx"]).toBe(project["src/routes/example-form.tsx"])
    expect(JSON.parse(next["package.json"] ?? "").scripts.postinstall).toBeUndefined()
  })
})

describe("upgrade", () => {
  it("merges a template fix into a starter file you edited, from the recorded catalog version", async () => {
    const previous = previousCatalog()
    const project = applied({}, await planProject({}, initRequest(), { catalog: previous }))
    expect(project["src/router.tsx"]).not.toContain(upgradedRouterLine)
    const router = project["src/router.tsx"] ?? ""

    const edited = {
      ...project,
      "src/router.tsx": router.replace("export function getRouter() {", "// Mine.\nexport function getRouter() {")
    }

    const planned = await planProject(
      edited,
      { intent: { command: "upgrade" } },
      {
        catalogs: (version) => (version === previous.version ? previous : undefined)
      }
    )

    expect(planned.status).toBe("planned")
    expect(planned.baseline?.source).toBe("cache")
    expect(planned.upgrade?.catalog).toEqual({ from: previous.version, to: catalog.version })
    const merged = written(planned, "src/router.tsx")
    expect(merged).toContain("// Mine.")
    expect(merged).toContain(upgradedRouterLine)
    expect(planned.merged.map((entry) => entry.path)).toContain("src/router.tsx")
  })
})
