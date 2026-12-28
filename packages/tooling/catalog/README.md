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

Every app also gets a `.gitattributes` that marks generated files, and the `@buildkitgg/cli` dev dependency at the
catalog's version, so `pnpm buildkit upgrade` runs in the project.

### Tools in every app

| Tool            | What it sets up                                                                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lint            | `oxlint.config.ts` with [`oxlint-config`](../oxlint-config/README.md), the [anti-slop rules](../oxlint-plugin-anti-slop/README.md) included. Your own rules go in the same file |
| Format          | `.oxfmtrc.json`, for Oxfmt                                                                                                                                                      |
| TypeScript      | [`typescript-utils`](../../core/typescript-utils/README.md), with its stricter built-in types on, so `JSON.parse` returns `unknown`                                             |
| Tests           | Vitest with happy-dom and Testing Library, a sample test, and a `pnpm test` step in CI                                                                                          |
| Build and types | `pnpm build`, with the React Compiler on, and `pnpm typecheck`                                                                                                                  |

The catalog writes its pins as caret ranges, such as `^19.3.1` for React, so apps take fixes without an upgrade. The CLI
is the exception: it's pinned exactly, because it carries the catalog that made the app.

## The `app` template

The wizard asks for the mode (`ssr` or `spa`), then whether to add a UI library, localization and a stable local URL.
All three default to no. A UI library also asks for the form library, and localization for the locales. `ci` is always
included. `catalog --json` describes the template with its gallery tags (`react`, `tanstack-start`, `ssr`, `spa`) and
links to this README and its source.

| Question     | Flags for yes                    | Flag for no | Option                                                               |
| ------------ | -------------------------------- | ----------- | -------------------------------------------------------------------- |
| UI library   | `--ui shadcn` or `--ui fluentui` | `--no-ui`   | `--set shadcn.forms=react-hook-form`; the default is `tanstack-form` |
| Localization | `--i18n i18n`                    | `--no-i18n` | `--set i18n.locales=en,fr`                                           |
| Local URL    | `--urls dev-domains`             | `--no-urls` |                                                                      |

Once the app is applied, `buildkit create` offers the setup steps: `pnpm install`, then `pnpm build`, which writes
`src/routeTree.gen.ts` for the type check, then a git repository with a first commit. Apps pin pnpm in `packageManager`,
so setup installs with pnpm whichever package manager ran the CLI. `--setup` runs them without asking, and `--no-setup`
lists them in the next steps instead.

The add-ons:

- `@buildkit/ci` writes `.github/workflows/ci.yml`, which runs `buildkit check`, lint, format, build, type-check and
  tests on pushes to `main` and pull requests into it. Its steps are keyed by `id`, so other add-ons add their own.
- `@buildkit/shadcn` sets up shadcn's components on Base UI, with Tailwind CSS and Lucide icons. See [shadcn](#shadcn).
- `@buildkit/fluentui` sets up Microsoft's Fluent UI v9. See [Fluent UI](#fluent-ui).
- `@buildkit/i18n` writes Lingui 6 into `src/i18n/` as app code you own: request middleware on `ssr`, browser detection
  on `spa`, a router wrapper, localized URLs through the router's rewrite, `<html lang dir>`, and catalogs in
  `src/locales`. It adds `i18n:extract` and `i18n:check` scripts, and a translation check to CI.
- `@buildkit/dev-domains` adds [`dev-domains`](../dev-domains/README.md) and a `dev:url` script, which serves the app at
  an address of its own, such as `https://my-app.localhost`. Each Git worktree gets its own too. Run
  `pnpm exec dev-domains setup` once on each computer first. `pnpm dev` works as before.

### What a UI library adds

Both UI libraries set up the same things, from files with the same names, so your pages import them the same way
whichever one you choose:

| File                          | What it does                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| `src/ui/provider.tsx`         | Wraps every page. It applies the theme and shows the dialogs `modals` opens                            |
| `src/ui/theme.ts`             | Light and dark themes that follow the device until someone chooses one, applied before the first paint |
| `src/ui/theme-select.tsx`     | A menu to choose the theme                                                                             |
| `src/ui/modals.ts`            | Opens a dialog from any code: `await modals.confirm({ title: "Delete draft?" })`                       |
| `src/ui/alerts.ts`            | Shows an alert from any code: `alerts.success({ title: "Saved" })`                                     |
| `src/routes/example-form.tsx` | A page at `/example-form` that uses all of them. It's yours to change or delete                        |

Alerts appear where a page renders `<AlertRegion manager={alerts} />`, so each page chooses the place.

The form fields come from the package for your UI library and form library, such as
[`shadcn-tanstack-form`](../../shadcn/shadcn-tanstack-form/README.md). To change the form library later, set the option,
then update the pages that use the fields, the sample included:

```sh
pnpm buildkit config set shadcn.forms=react-hook-form
```

### shadcn

`@buildkit/shadcn` adds [`shadcn-sync`](../../shadcn/shadcn-sync/README.md), which builds the components into a
`@buildkitgg/shadcn` package inside the app. Besides the [files above](#what-a-ui-library-adds), it writes:

- a `postinstall` script, `shadcn-sync sync --base base --icons lucide --style nova --theme neutral --css tailwind`, so
  every install builds the components
- `src/styles/shadcn.css`, which imports Tailwind and the components' stylesheet. The root shell links it before
  `src/styles.css`, so your own styles win

The first install downloads the components from shadcn's registry and records them in `shadcn-registry.json`. Commit
that file: later installs, CI included, build from it without the network. With `CI` set and no snapshot yet, that first
install stops and asks you to run it locally.

To change the style, theme, icons or primitives, run `shadcn-sync` in the app. It updates the `postinstall` to match:

```sh
pnpm exec shadcn-sync set --style vega
```

The dark theme is the `dark` class on `<html>`, so Tailwind's `dark:` variant follows the theme too.

### Fluent UI

`@buildkit/fluentui` adds `@fluentui/react-components`, with the date and time pickers the form fields use. Besides the
[files above](#what-a-ui-library-adds), it writes:

- `src/ui/renderer.tsx` and `src/ui/server.ts`, on `ssr` only. Request middleware puts the styles of the components on
  each page in its `<head>`, with the dark theme's colors, so the page has its styles and theme before its scripts load
- `src/styles/fluentui.css`, which keeps the browser's own colors in step with the theme

To use your brand's colors, pass your own Fluent themes in `src/ui/theme.ts`. `<html>` has the `dark` class in the dark
theme, for your own CSS. With localization, the provider also follows the active locale's direction.

### Changing the UI library

An app has one UI library. Adding the other asks before it replaces the first, or takes the answer as a flag:

```sh
pnpm buildkit add fluentui --replace shadcn
```

That swaps the packages and the files in `src/ui`. The new library's fields use TanStack Form unless you also set its
`forms` option. Pages that import `modals`, `alerts` or `ThemeSelect` keep working. Update the ones that import the old
library's components, the sample included, before the next build.
