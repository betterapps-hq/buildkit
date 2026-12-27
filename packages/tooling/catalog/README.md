# @buildkitgg/catalog

Buildkit's scaffolding catalog for [`@buildkitgg/scaffolder`](../scaffolder/README.md): the TanStack Start target, the
`app` template, and the add-ons `buildkit create` and `buildkit add` offer. You run it through the
[`buildkit` CLI](../cli/README.md); import it directly only to plan Buildkit apps in your own tools.

Requires Node.js 24 or later. Until 1.0, minor versions may change what the catalog generates.

```ts
import { catalog, settings } from "@buildkitgg/catalog"
import { memoryTree, plan } from "@buildkitgg/scaffolder"

const planned = await plan({
  catalog,
  settings,
  tree: memoryTree({}),
  request: { intent: { command: "init", answers: { template: "app", mode: "ssr", name: "my-app" } } }
})
```

`settings` names Buildkit's state files: `buildkit.jsonc` for your choices, `.buildkit/` for the lock, and `.env` for
secrets the wizard asks for.

## The target

`tanstack-start` is a React app on TanStack Start with two modes: `ssr` (server-rendered) and `spa` (one prerendered
shell at `/index.html`). It names no cloud: the app has no Wrangler config, no bindings and no cloud names in its code
or `buildkit.jsonc`. Its starter files import the generated glue in `src/generated/buildkit/` once, at `create`, so an
add-on wires itself in through those generated files and never edits the starter files.

| Point                      | Kind   | Generated file | Used by                                                                         |
| -------------------------- | ------ | -------------- | ------------------------------------------------------------------------------- |
| `vite.plugins`             | list   | `config.ts`    | `vite.config.ts`: `pre`, then `framework` before `tanstackStart()`, then `post` |
| `server.requestMiddleware` | chain  | `server.ts`    | `src/start.ts`, after Start's CSRF check for server functions                   |
| `app.providers`            | nest   | `client.ts`    | `src/app/providers.tsx`, around every page in the root shell                    |
| `app.bootstrap`            | list   | `client.ts`    | `src/client.tsx`, before the browser hydrates                                   |
| `router.wrappers`          | wrap   | `client.ts`    | `getRouter()` in `src/router.tsx`                                               |
| `router.rewrite`           | single | `client.ts`    | The router's `rewrite` option                                                   |
| `html.attributes`          | single | `client.ts`    | A hook the root shell calls for `<html lang dir>`                               |
| `html.stylesheets`         | list   | `client.ts`    | The root shell's stylesheet links, before the app's own `src/styles.css`        |

Every app also gets lint, format, build and type-check scripts, a `.gitattributes` that marks generated files, and the
`@buildkitgg/cli` dev dependency at the catalog's version, so `pnpm buildkit upgrade` runs in the project.

The catalog writes its pins as caret ranges, such as `^19.3.1` for React, so apps take fixes without an upgrade. The CLI
is the exception: it's pinned exactly, because it carries the catalog that made the app.

## The `app` template

The wizard asks for the mode (`ssr` or `spa`), then "Add a UI library?" and "Add localization?". Both default to no, and
localization also asks for the locales. The UI libraries are shadcn and Fluent UI. `ci` is always included. From the
command line, `--ui shadcn` or `--ui fluentui`, and `--i18n i18n`, answer the questions with yes, and `--no-ui` and
`--no-i18n` with no. `catalog --json` describes the template with its gallery tags (`react`, `tanstack-start`, `ssr`,
`spa`) and links to this README and its source.

Once the app is applied, `buildkit create` offers the setup steps: `pnpm install`, then `pnpm build`, which writes
`src/routeTree.gen.ts` for the type check, then a git repository with a first commit. Apps pin pnpm in `packageManager`,
so setup installs with pnpm whichever package manager ran the CLI. `--setup` runs them without asking, and `--no-setup`
lists them in the next steps instead.

The add-ons:

- `@buildkit/ci` writes `.github/workflows/ci.yml`, which runs `buildkit check`, lint, format, build and type-check on
  pushes to `main` and pull requests into it. Its steps are keyed by `id`, so other add-ons add their own.
- `@buildkit/shadcn` sets up shadcn's components on Base UI, with Tailwind CSS, Lucide icons and TanStack Form fields.
  See [shadcn](#shadcn).
- `@buildkit/fluentui` sets up Microsoft's Fluent UI v9, with its light theme and TanStack Form fields. See
  [Fluent UI](#fluent-ui).
- `@buildkit/i18n` writes Lingui 6 into `src/i18n/` as app code you own: request middleware on `ssr`, browser detection
  on `spa`, a router wrapper, localized URLs through the router's rewrite, `<html lang dir>`, and catalogs in
  `src/locales`. It adds `i18n:extract` and `i18n:check` scripts, and a translation check to CI.

### shadcn

`@buildkit/shadcn` adds [`shadcn-sync`](../../shadcn/shadcn-sync/README.md), which builds the components into a
`@buildkitgg/shadcn` package inside the app, and [`shadcn-tanstack-form`](../../shadcn/shadcn-tanstack-form/README.md)
for forms. It writes:

- a `postinstall` script, `shadcn-sync sync --base base --icons lucide --style nova --theme neutral --css tailwind`, so
  every install builds the components
- `src/styles/shadcn.css`, which imports Tailwind and the components' stylesheet. The root shell links it before
  `src/styles.css`, so your own styles win
- `src/routes/example-form.tsx`, a sample form at `/example-form`. It's yours to change or delete

The first install downloads the components from shadcn's registry and records them in `shadcn-registry.json`. Commit
that file: later installs, CI included, build from it without the network. With `CI` set and no snapshot yet, that first
install stops and asks you to run it locally.

To change the style, theme, icons or primitives, run `shadcn-sync` in the app. It updates the `postinstall` to match:

```sh
pnpm exec shadcn-sync set --style vega
```

The components use shadcn's light colors until `<html>` has the `dark` class.
[`shadcn-theme`](../../shadcn/shadcn-theme/README.md) sets it from the device or each user's choice.

### Fluent UI

`@buildkit/fluentui` adds `@fluentui/react-components` and
[`fluentui-tanstack-form`](../../fluentui/fluentui-tanstack-form/README.md) for forms, with the date and time pickers
its fields use. It writes:

- `src/fluentui/provider.tsx`, which gives every page Fluent's light theme. To use your own, change `theme` there. With
  localization, it also follows the active locale's direction
- `src/fluentui/renderer.tsx` and `src/fluentui/server.ts`, on `ssr` only. Request middleware puts the styles of the
  components on each page in its `<head>`, so the page is styled before its scripts load
- `src/styles/fluentui.css`, which keeps the browser's own colors light to match the theme, until `<html>` has the
  `dark` class
- `src/routes/example-form.tsx`, a sample form at `/example-form`. It's yours to change or delete

For dark and system themes, use [`fluentui-theme`](../../fluentui/fluentui-theme/README.md) with its `element` binding,
which sets that class to match.

### Changing the UI library

An app has one UI library. Adding the other asks before it replaces the first, or takes the answer as a flag:

```sh
pnpm buildkit add fluentui --replace shadcn
```

That swaps the packages and setup files. Your pages still import the old library, the sample form included, so update
them before the next build.
