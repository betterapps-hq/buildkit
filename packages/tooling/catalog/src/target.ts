import { defineTarget, type Contribution, type TargetContext } from "@buildkitgg/scaffolder"
import { dependency, file, fromTemplate, json, jsonItems, jsonKey } from "./files.js"
import { generatedFolder, startPoints } from "./points.js"
import { printWidth } from "./settings.js"
import { catalogVersion } from "./version.js"

const common = "tanstack-start/common"

/** Paths tools regenerate. The formatter and linter skip them, and GitHub collapses them in diffs. */
const generatedPaths = [`${generatedFolder}/**`, "src/routeTree.gen.ts", ".buildkit/lock.json"]

/** Written by shadcn-sync in an app with the shadcn add-on. The formatter's config is a starter file, so it's listed for every app. */
const shadcnSnapshot = "shadcn-registry.json"

const compilerOptions = {
  target: "ES2023",
  lib: ["ES2023", "DOM", "DOM.Iterable"],
  module: "ESNext",
  moduleResolution: "Bundler",
  jsx: "react-jsx",
  strict: true,
  noUncheckedIndexedAccess: true,
  noFallthroughCasesInSwitch: true,
  isolatedModules: true,
  skipLibCheck: true,
  noEmit: true
}

function appName(name: string): string {
  return ["/** The app's name, shown in page titles. */", `export const appName = ${JSON.stringify(name)}`, ""].join(
    "\n"
  )
}

function base(ctx: TargetContext): Contribution[] {
  const mode = ctx.target.mode

  return [
    jsonKey("package.json", "/name", ctx.project.name),
    jsonKey("package.json", "/version", "0.0.0"),
    jsonKey("package.json", "/private", true),
    jsonKey("package.json", "/type", "module"),
    jsonKey("package.json", "/packageManager", "pnpm@12.31.0"),
    jsonKey("package.json", "/engines", { node: ">=24" }),
    { kind: "script", name: "dev", command: "vite dev" },
    { kind: "script", name: "build", command: "vite build" },
    { kind: "script", name: "preview", command: "vite preview" },
    { kind: "script", name: "typecheck", command: "tsc --noEmit" },
    { kind: "script", name: "test", command: "vitest run" },
    { kind: "script", name: "lint", command: "oxlint --max-warnings=0" },
    { kind: "script", name: "format", command: "oxfmt" },
    { kind: "script", name: "format:check", command: "oxfmt --check" },
    ...["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start", "@buildkitgg/typescript-utils"].map(
      (name) => dependency(ctx, name)
    ),
    // Exact, unlike the catalog's caret ranges: the CLI carries the catalog, so `pnpm buildkit` runs the version that
    // made the app.
    { kind: "dependency", name: "@buildkitgg/cli", version: catalogVersion, dev: true },
    ...[
      "vite",
      "@vitejs/plugin-react",
      "oxc-transform-react",
      "typescript",
      "@types/react",
      "@types/react-dom",
      "@types/node",
      "oxlint",
      "@buildkitgg/oxlint-config",
      "oxfmt",
      "vitest",
      "happy-dom",
      "@testing-library/react",
      "@testing-library/dom",
      "@testing-library/user-event",
      "@testing-library/jest-dom"
    ].map((name) => dependency(ctx, name, true)),
    { kind: "json", path: "tsconfig.json", pointer: "/compilerOptions", op: "merge", value: compilerOptions },
    // The reset makes JSON.parse and response.json() return `unknown`, and `.filter(Boolean)` drop falsy types.
    jsonItems("tsconfig.json", "/compilerOptions/types", ["@buildkitgg/typescript-utils/reset", "vite/client", "node"]),
    jsonItems("tsconfig.json", "/include", ["src", "vite.config.ts", "vitest.config.ts", "oxlint.config.ts"]),
    {
      kind: "lines",
      path: ".gitignore",
      lines: ["node_modules/", "dist/", ".output/", ".tanstack/", "coverage/", ".env", ".env.*", "!.env.example"]
    },
    {
      kind: "lines",
      path: ".gitattributes",
      lines: ["* text=auto eol=lf", ...generatedPaths.map((path) => `${path} linguist-generated`)]
    },
    file(
      ".oxfmtrc.json",
      json({
        $schema: "./node_modules/oxfmt/configuration_schema.json",
        // The engine lays out the JSON it edits for this width, so package.json, tsconfig.json and buildkit.jsonc are
        // formatted like the rest. It keeps package.json's key order, so the formatter doesn't sort it.
        printWidth,
        semi: false,
        trailingComma: "none",
        sortImports: { enabled: true, newlinesBetween: false, sortSpecifiers: true },
        sortPackageJson: false,
        ignorePatterns: ["dist/**", ".output/**", "pnpm-lock.yaml", shadcnSnapshot, ...generatedPaths]
      })
    ),
    fromTemplate(`tanstack-start/${mode}`, "vite.config.ts"),
    fromTemplate(common, "vitest.config.ts"),
    fromTemplate(common, "oxlint.config.ts"),
    fromTemplate(common, "src/start.ts"),
    fromTemplate(common, "src/router.tsx"),
    fromTemplate(common, "src/client.tsx"),
    fromTemplate(common, "src/routes/__root.tsx"),
    fromTemplate(common, "src/app/providers.tsx"),
    fromTemplate(common, "src/components/route-states.tsx"),
    fromTemplate(common, "src/testing/setup.ts"),
    fromTemplate(common, "src/styles.css"),
    file("src/app/site.ts", appName(ctx.project.name)),
    fromTemplate(common, "src/routes/index.tsx", "sample"),
    fromTemplate(common, "src/components/route-states.test.tsx", "sample"),
    fromTemplate(common, "AGENTS.md", "sample"),
    fromTemplate(common, "README.md", "sample"),
    { kind: "command", run: "pnpm install", when: "after-apply", why: "Install dependencies", setup: true },
    // The build writes src/routeTree.gen.ts, which pnpm typecheck reads. pnpm dev keeps it current.
    { kind: "command", run: "pnpm build", when: "after-install", why: "Generate the route tree", setup: true }
  ]
}

/**
 * TanStack Start with React, server-rendered or as a single-page app. It names no cloud: an app deploys through Better
 * Apps' deploy service, whose Vite plugin goes in the `framework` band of `vite.plugins`, before `tanstackStart()`.
 */
export const tanstackStart = defineTarget({
  id: "tanstack-start",
  title: "TanStack Start",
  description: "A React app on TanStack Start, with file-based routes and server functions.",
  family: "tanstack-start",
  modes: [
    {
      id: "ssr",
      title: "Server-rendered",
      renderModel: "ssr-loader",
      facets: ["react", "vite", "ssr", "request-middleware", "root-loader", "router-rewrite", "server-functions"]
    },
    {
      id: "spa",
      title: "Single-page app",
      renderModel: "spa",
      facets: ["react", "vite", "spa", "router-rewrite", "server-functions"]
    }
  ],
  points: startPoints,
  base
})
