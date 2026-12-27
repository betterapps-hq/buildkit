import { defineAddon, match, type Contribution } from "@buildkitgg/scaffolder"
import { dependency, fromTemplate } from "../files.js"

/**
 * Microsoft's Fluent UI v9 with TanStack Form fields. On a server-rendered app, request middleware puts the styles of
 * the components on each page in its `<head>`, so the page is styled before its scripts load.
 */
export const fluentui = defineAddon({
  id: "@buildkit/fluentui",
  version: "1.0.0",
  title: "Fluent UI",
  description: "Fluent UI v9 components, with Fluent's light theme and TanStack Form fields.",
  provides: { ui: { library: "fluentui" } },
  conflicts: ["provides:ui"],
  // The versions the provider, the styles middleware and the sample form are written for.
  packages: {
    "@buildkitgg/fluentui-tanstack-form": ">=0.2 <1",
    "@fluentui/react-components": ">=9.75 <10",
    "@fluentui/react-datepicker-compat": ">=0.6 <1",
    "@fluentui/react-timepicker-compat": ">=0.4 <1",
    "@tanstack/react-form": ">=1.18 <2"
  },
  supports: ({ target }) =>
    target.family === "tanstack-start" ? true : "The provider and the sample form are written for TanStack Start.",
  contribute: (ctx): Contribution[] => [
    dependency(ctx, "@buildkitgg/fluentui-tanstack-form"),
    dependency(ctx, "@fluentui/react-components"),
    // The date and time fields' controls, which the form fields need installed.
    dependency(ctx, "@fluentui/react-datepicker-compat"),
    dependency(ctx, "@fluentui/react-timepicker-compat"),
    dependency(ctx, "@tanstack/react-form"),
    fromTemplate("fluentui/common", "src/styles/fluentui.css"),
    fromTemplate("fluentui/common", "src/routes/example-form.tsx", "sample"),
    // With localization, the provider also follows the active locale's direction.
    fromTemplate(ctx.selected("@buildkit/i18n") ? "fluentui/i18n" : "fluentui/common", "src/fluentui/provider.tsx"),
    {
      kind: "entry",
      point: "app.providers",
      id: "theme",
      value: { ref: { module: "./src/fluentui/provider", export: "FluentAppProvider" } }
    },
    {
      kind: "entry",
      point: "html.stylesheets",
      id: "color-scheme",
      value: { ref: { module: "./src/styles/fluentui.css?url", export: "default" } }
    },
    ...match(ctx.target.renderModel, {
      "ssr-loader": (): Contribution[] => [
        fromTemplate("fluentui/ssr", "src/fluentui/renderer.tsx"),
        fromTemplate("fluentui/ssr", "src/fluentui/server.ts"),
        // Outermost, so the theme's own styles go through the request's renderer too.
        {
          kind: "entry",
          point: "app.providers",
          id: "renderer",
          order: { band: "pre" },
          value: { ref: { module: "./src/fluentui/renderer", export: "FluentRendererProvider" } }
        },
        {
          kind: "entry",
          point: "server.requestMiddleware",
          id: "styles",
          value: { ref: { module: "./src/fluentui/server", export: "stylesMiddleware" } }
        }
      ],
      // The browser renders every page, so Fluent adds the styles there.
      spa: (): Contribution[] => []
    })
  ],
  nextSteps: () => [
    "Open /example-form for a form to start from: src/routes/example-form.tsx. Import components from @fluentui/react-components.",
    "To use your own theme, change it in src/fluentui/provider.tsx."
  ]
})
