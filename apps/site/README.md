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

## Performance

The page should score 100 in every Lighthouse category. Check a production build rather than the dev server.

- `src/App.tsx` gives each section its own `Suspense` boundary, so React hydrates them one at a time.
- `src/styles.css` sets `content-visibility: auto` on the sections far down the page. Its `contain-intrinsic-height`
  values are the sections' real heights, so in-page links land in the right place. Update them when a section's height
  changes a lot.
- `src/prerender.tsx` preloads the Geist file that the first screen uses.
- Artwork has smaller copies named after their width, such as `hero-1104.webp`. Export them again with the artwork.

## Search

`index.html` holds the page's title, description, social tags, and structured data. `public/sitemap.xml` lists the
landing page. Keep the description the same in all three places in `index.html`.

## Motion

`src/components/FlowingLines` draws the lines behind the closing section with a WebGL shader. The shader and its still
load when the section comes near the screen, and the animation pauses off screen. The still shows instead when WebGL is
unavailable or the visitor prefers reduced motion.

## Deployment

The production build first bundles the browser app, then renders the same `Page` component through a temporary server
bundle in `.generated/server`. Only `dist` is deployed; GitHub Pages needs no Node server.

`PAGES_BASE` defaults to `/` for buildkit.gg and can be set to `/buildkit/` for the repository's default Pages URL.
Production Storybook files must be copied into `dist/storybook` and reference docs into `dist/docs` before uploading the
Pages artifact. The Pages workflow does this after both builds succeed. See [website operations](../../docs/website.md).
