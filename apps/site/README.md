# Buildkit.gg

React marketing page for buildkit.gg, built with Vite, the React Compiler, and TypeScript. Run
`pnpm --filter @buildkitgg/site dev` and open the printed URL. Storybook and docs links use the local servers during
development (`pnpm --filter @buildkitgg/behavior-storybook storybook` and `pnpm --filter @buildkitgg/docs dev`).

Each section in `src/sections` has its own stylesheet. The shared tokens and base styles live in `src/styles.css`.

`src/components/Code` highlights the code samples. A line can have a `wide` and a `narrow` version, so samples fit a
phone without scrolling.

## Rendering

The production build prerenders the page to static HTML. React hydrates the mobile menu, shadcn sync options, copy
buttons, and closing animation. Geist and Geist Mono are bundled from `@fontsource-variable`.

The hero, layer, and worktree artwork in `public` is exported from the page's [Pen design](../../docs/website.md).

## Motion

`src/components/FlowingLines` draws the lines behind the closing section with a WebGL shader. The animation pauses off
screen. A still shows instead when WebGL is unavailable or the visitor prefers reduced motion.

## Security headers

`public/_headers` sets the response headers for the landing page, docs, and Storybook. The landing page can load only
its own scripts, styles, fonts, and images. Its policy blocks inline scripts, inline `style` attributes in the
prerendered HTML, and `data:` URLs, so update the policy in the same change as anything that needs them.

`dev` and `preview` don't send these headers. Check a change to them on a [Cloudflare preview](#deployment).

## Deployment

The production build first bundles the browser app, then renders the same `Page` component through a temporary server
bundle in `.generated/server`. `dist` is static, and Cloudflare serves it with the settings in `cloudflare.config.ts`.

The website workflow copies Storybook into `dist/storybook` and the reference docs into `dist/docs`, then deploys. To
try a build on Cloudflare without changing buildkit.gg, sign in with `cf auth login` and run this from `apps/site`:

```sh
pnpm exec cf previews deploy ./dist
```

See [website operations](../../docs/website.md).
