import { defineAddon, type Contribution } from "@buildkitgg/scaffolder"
import { dependency, fromTemplate } from "../files.js"

/** The registry snapshot shadcn-sync writes at the first install. Every later install builds the components from it. */
const snapshotFile = "shadcn-registry.json"

/**
 * shadcn's components on Base UI, built into the app by shadcn-sync, with TanStack Form fields on top. The app's own
 * Tailwind builds the components' classes, so the app can use the same classes and colors.
 */
export const shadcn = defineAddon({
  id: "@buildkit/shadcn",
  version: "1.0.0",
  title: "shadcn",
  description: "shadcn components on Base UI, with Tailwind CSS, Lucide icons and TanStack Form fields.",
  provides: { ui: { library: "shadcn" } },
  conflicts: ["provides:ui"],
  // The majors the stylesheet, the sample form and the postinstall's options are written for.
  packages: {
    "@buildkitgg/shadcn-sync": ">=0.2 <1",
    "@buildkitgg/shadcn-tanstack-form": ">=0.2 <1",
    "@base-ui/react": ">=1.9 <2",
    "@tanstack/react-form": ">=1.18 <2",
    tailwindcss: ">=4.3 <5",
    "@tailwindcss/vite": ">=4.3 <5"
  },
  supports: ({ target }) =>
    target.family === "tanstack-start" ? true : "The stylesheet and the sample form are written for TanStack Start.",
  contribute: (ctx): Contribution[] => [
    // Listed from the start, so the first install already records it in the lockfile.
    {
      kind: "dependency",
      name: "@buildkitgg/shadcn",
      version: "link:node_modules/.buildkit/shadcn"
    },
    dependency(ctx, "@buildkitgg/shadcn-tanstack-form"),
    dependency(ctx, "@base-ui/react"),
    dependency(ctx, "@tanstack/react-form"),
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
    fromTemplate("shadcn/common", "src/routes/example-form.tsx", "sample"),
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
    "Open /example-form for a form to start from: src/routes/example-form.tsx. Import components from @buildkitgg/shadcn.",
    "Keep shadcn-registry.json in git. The first install writes it, and CI builds the components from it."
  ]
})
