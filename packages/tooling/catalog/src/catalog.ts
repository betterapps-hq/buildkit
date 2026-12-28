import { defineCatalog, defineQuestion, defineTemplate } from "@buildkitgg/scaffolder"
import { ci } from "./addons/ci.js"
import { devDomains } from "./addons/dev-domains.js"
import { fluentui } from "./addons/fluentui.js"
import { i18n } from "./addons/i18n.js"
import { shadcn } from "./addons/shadcn.js"
import { tanstackStart } from "./target.js"
import { catalogVersion } from "./version.js"
import { versions } from "./versions.js"

/** Buildkit's catalog: what `buildkit create` can make, and what `buildkit add` can add. */
export const catalog = defineCatalog({
  id: "@buildkitgg/catalog",
  version: catalogVersion,
  // Apps take fixes without an upgrade: `package.json` gets `^19.3.1` for a 19.3.1 pin.
  range: "caret",
  facets: ["react", "vite", "ssr", "spa", "request-middleware", "root-loader", "router-rewrite", "server-functions"],
  versions,
  targets: [tanstackStart],
  questions: [
    defineQuestion({
      id: "ui",
      title: "UI library",
      question: "Add a UI library?",
      choose: "Which one?",
      pick: "one",
      choices: [
        { addon: "@buildkit/shadcn", hint: "Components on Base UI, with Tailwind CSS" },
        { addon: "@buildkit/fluentui", hint: "Microsoft's Fluent UI v9 components" }
      ]
    }),
    defineQuestion({
      id: "i18n",
      title: "Localization",
      question: "Add localization?",
      pick: "one",
      choices: [{ addon: "@buildkit/i18n", hint: "Lingui, with locale detection and localized URLs" }]
    }),
    defineQuestion({
      id: "urls",
      title: "Local URLs",
      question: "Add a stable local URL?",
      pick: "one",
      choices: [{ addon: "@buildkit/dev-domains", hint: "https://my-app.localhost, and one for each Git worktree" }]
    })
  ],
  templates: [
    defineTemplate({
      id: "app",
      title: "App",
      description: "A React app on TanStack Start, server-rendered or as a single-page app.",
      target: "tanstack-start",
      required: ["@buildkit/ci"],
      questions: ["ui", "i18n", "urls"],
      gallery: {
        tags: ["react", "tanstack-start", "ssr", "spa"],
        links: {
          docs: "https://github.com/betterapps-hq/buildkit/tree/main/packages/tooling/catalog#readme",
          source: "https://github.com/betterapps-hq/buildkit/tree/main/packages/tooling/catalog"
        }
      }
    })
  ],
  addons: [ci, i18n, shadcn, fluentui, devDomains]
})
