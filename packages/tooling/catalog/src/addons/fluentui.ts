import { defineAddon, match, type Contribution } from "@buildkitgg/scaffolder"
import { dependency, fromTemplate } from "../files.js"
import { formOptions, formPackages } from "./forms.js"

/** The app's theme, dialogs and alerts. shadcn's files have the same names, so pages import them the same way. */
const uiFiles = ["src/ui/theme.ts", "src/ui/theme-select.tsx", "src/ui/modals.ts", "src/ui/alerts.ts"]

/**
 * Microsoft's Fluent UI v9 with form fields, themes, dialogs and alerts. On a server-rendered app, request middleware
 * puts the styles of the components on each page in its `<head>`, so the page is styled before its scripts load.
 */
export const fluentui = defineAddon({
  id: "@buildkit/fluentui",
  version: "1.0.0",
  title: "Fluent UI",
  description: "Fluent UI v9 components, with form fields, light and dark themes, dialogs and alerts.",
  provides: { ui: { library: "fluentui" } },
  conflicts: ["provides:ui"],
  // The versions the provider, the styles middleware and the sample form are written for.
  packages: {
    "@buildkitgg/fluentui-tanstack-form": ">=0.2 <1",
    "@buildkitgg/fluentui-react-hook-form": ">=0.2 <1",
    "@buildkitgg/fluentui-theme": ">=0.2 <1",
    "@buildkitgg/fluentui-modals-manager": ">=2 <3",
    "@buildkitgg/fluentui-alerts-manager": ">=0.1 <1",
    "@fluentui/react-components": ">=9.75 <10",
    "@fluentui/react-datepicker-compat": ">=0.6 <1",
    "@fluentui/react-timepicker-compat": ">=0.4 <1",
    "@tanstack/react-form": ">=1.18 <2",
    "react-hook-form": ">=7.55 <8"
  },
  options: formOptions,
  ask: ["forms"],
  supports: ({ target }) =>
    target.family === "tanstack-start" ? true : "The provider and the sample form are written for TanStack Start.",
  contribute: (ctx): Contribution[] => [
    dependency(ctx, `@buildkitgg/fluentui-${ctx.options.forms}`),
    dependency(ctx, formPackages[ctx.options.forms]),
    dependency(ctx, "@buildkitgg/fluentui-theme"),
    dependency(ctx, "@buildkitgg/fluentui-modals-manager"),
    dependency(ctx, "@buildkitgg/fluentui-alerts-manager"),
    dependency(ctx, "@fluentui/react-components"),
    // The date and time fields' controls, which the form fields need installed.
    dependency(ctx, "@fluentui/react-datepicker-compat"),
    dependency(ctx, "@fluentui/react-timepicker-compat"),
    fromTemplate("fluentui/common", "src/styles/fluentui.css"),
    ...uiFiles.map((path) => fromTemplate("fluentui/common", path)),
    fromTemplate(`fluentui/${ctx.options.forms}`, "src/routes/example-form.tsx", "sample"),
    // With localization, the provider also follows the active locale's direction.
    fromTemplate(ctx.selected("@buildkit/i18n") ? "fluentui/i18n" : "fluentui/common", "src/ui/provider.tsx"),
    {
      kind: "entry",
      point: "app.providers",
      id: "ui",
      value: { ref: { module: "./src/ui/provider", export: "UiProvider" } }
    },
    {
      kind: "entry",
      point: "html.stylesheets",
      id: "color-scheme",
      value: { ref: { module: "./src/styles/fluentui.css?url", export: "default" } }
    },
    ...match(ctx.target.renderModel, {
      "ssr-loader": (): Contribution[] => [
        fromTemplate("fluentui/ssr", "src/ui/renderer.tsx"),
        fromTemplate("fluentui/ssr", "src/ui/server.ts"),
        // Outermost, so the theme's own styles go through the request's renderer too.
        {
          kind: "entry",
          point: "app.providers",
          id: "renderer",
          order: { band: "pre" },
          value: { ref: { module: "./src/ui/renderer", export: "FluentRendererProvider" } }
        },
        {
          kind: "entry",
          point: "server.requestMiddleware",
          id: "styles",
          value: { ref: { module: "./src/ui/server", export: "stylesMiddleware" } }
        }
      ],
      // The browser renders every page, so Fluent adds the styles there.
      spa: (): Contribution[] => []
    })
  ],
  nextSteps: () => [
    "Open /example-form to try a form, a dialog, an alert and the themes: src/routes/example-form.tsx. Import components from @fluentui/react-components.",
    "To use your brand's colors, pass your own Fluent themes in src/ui/theme.ts."
  ]
})
