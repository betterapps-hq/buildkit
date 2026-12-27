# Buildkit.gg

React marketing page for GitHub Pages, built with Vite, the React Compiler, and TypeScript. Run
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

## Security

`securityTags.ts` adds a content security policy and a referrer policy to the built page as meta tags. The page can load
only its own scripts, styles, fonts, and images. Inline scripts, inline `style` attributes in the prerendered HTML, and
`data:` URLs are blocked, so update the policy in the same change as anything that needs them.

The dev server leaves both tags out because it relies on inline scripts and styles. Check policy changes with
`pnpm --filter @buildkitgg/site build`, then `pnpm --filter @buildkitgg/site preview`.

## Deployment

The production build first bundles the browser app, then renders the same `Page` component through a temporary server
bundle in `.generated/server`. Only `dist` is deployed; GitHub Pages needs no Node server.

`PAGES_BASE` defaults to `/` for buildkit.gg and can be set to `/buildkit/` for the repository's default Pages URL.
Production Storybook files must be copied into `dist/storybook` and reference docs into `dist/docs` before uploading the
Pages artifact. The Pages workflow does this after both builds succeed. See [website operations](../../docs/website.md).
