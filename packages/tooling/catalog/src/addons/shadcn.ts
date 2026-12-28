import { defineAddon, type Contribution } from "@buildkitgg/scaffolder"
import { dependency, fromTemplate } from "../files.js"
import { formOptions, formPackages } from "./forms.js"

/** The registry snapshot shadcn-sync writes at the first install. Every later install builds the components from it. */
const snapshotFile = "shadcn-registry.json"

/** The app's theme, dialogs and alerts. Fluent UI's files have the same names, so pages import them the same way. */
const uiFiles = [
  "src/ui/provider.tsx",
  "src/ui/theme.ts",
  "src/ui/theme-select.tsx",
  "src/ui/modals.ts",
  "src/ui/alerts.ts"
]

/**
 * shadcn's components on Base UI, built into the app by shadcn-sync, with form fields, themes, dialogs and alerts on top.
 * The app's own Tailwind builds the components' classes, so the app can use the same classes and colors.
 */
export const shadcn = defineAddon({
  id: "@buildkit/shadcn",
  version: "1.0.0",
  title: "shadcn",
  description:
    "shadcn components on Base UI, with Tailwind CSS, form fields, light and dark themes, dialogs and alerts.",
  provides: { ui: { library: "shadcn" } },
  conflicts: ["provides:ui"],
  // The majors the app code and the postinstall's options are written for.
  packages: {
    "@buildkitgg/shadcn-sync": ">=0.2 <1",
    "@buildkitgg/shadcn-tanstack-form": ">=0.2 <1",
    "@buildkitgg/shadcn-react-hook-form": ">=0.2 <1",
    "@buildkitgg/shadcn-theme": ">=0.3 <1",
    "@buildkitgg/shadcn-modals-manager": ">=3 <4",
    "@buildkitgg/shadcn-alerts-manager": ">=0.2 <1",
    "@base-ui/react": ">=1.9 <2",
    "@tanstack/react-form": ">=1.18 <2",
    "react-hook-form": ">=7.55 <8",
    tailwindcss: ">=4.3 <5",
    "@tailwindcss/vite": ">=4.3 <5"
  },
  options: formOptions,
  ask: ["forms"],
  supports: ({ target }) =>
    target.family === "tanstack-start" ? true : "The provider and the sample form are written for TanStack Start.",
  contribute: (ctx): Contribution[] => [
    // Listed from the start, so the first install already records it in the lockfile.
    {
      kind: "dependency",
      name: "@buildkitgg/shadcn",
      version: "link:node_modules/.buildkit/shadcn"
    },
    dependency(ctx, `@buildkitgg/shadcn-${ctx.options.forms}`),
    dependency(ctx, formPackages[ctx.options.forms]),
    dependency(ctx, "@buildkitgg/shadcn-theme"),
    dependency(ctx, "@buildkitgg/shadcn-modals-manager"),
    dependency(ctx, "@buildkitgg/shadcn-alerts-manager"),
    dependency(ctx, "@base-ui/react"),
    dependency(ctx, "lucide-react"),
    dependency(ctx, "@buildkitgg/shadcn-sync", true),
    dependency(ctx, "tailwindcss", true),
    dependency(ctx, "@tailwindcss/vite", true),
    {
      kind: "script",
      name: "postinstall",
      command: "shadcn-sync sync --base base --icons lucide --style nova --theme neutral --css tailwind"
    },
    { kind: "lines", path: ".gitattributes", lines: [`${snapshotFile} linguist-generated`] },
    fromTemplate("shadcn/common", "src/styles/shadcn.css"),
    ...uiFiles.map((path) => fromTemplate("shadcn/common", path)),
    fromTemplate(`shadcn/${ctx.options.forms}`, "src/routes/example-form.tsx", "sample"),
    {
      kind: "entry",
      point: "app.providers",
      id: "ui",
      value: { ref: { module: "./src/ui/provider", export: "UiProvider" } }
    },
    {
      kind: "entry",
      point: "vite.plugins",
      id: "tailwind",
      order: { band: "pre" },
      value: { call: { module: "@tailwindcss/vite", export: "default" } }
    },
    {
      kind: "entry",
      point: "html.stylesheets",
      id: "shadcn",
      value: { ref: { module: "./src/styles/shadcn.css?url", export: "default" } }
    }
  ],
  nextSteps: () => [
    "Open /example-form to try a form, a dialog, an alert and the themes: src/routes/example-form.tsx. Import components from @buildkitgg/shadcn.",
    "Keep shadcn-registry.json in git. The first install writes it, and CI builds the components from it."
  ]
})
