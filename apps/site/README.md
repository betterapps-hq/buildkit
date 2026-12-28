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

The privacy policy at `/privacy` (`privacy.html`, `src/Privacy.tsx`) is prerendered the same way.

## Performance

The page should score 100 in every Lighthouse category. Check a production build rather than the dev server.

- `src/App.tsx` gives each section its own `Suspense` boundary, so React hydrates them one at a time. `src/main.tsx`
  hydrates in a transition, which splits the work into short steps.
- `src/styles.css` sets `content-visibility: auto` on the sections far down the page. Its `contain-intrinsic-height`
  values are the sections' real heights, so in-page links land in the right place. Update them when a section's height
  changes a lot.
- `src/sections/AppPackages/app-packages.css` does the same for the package notes and the package list, but only while
  the address has no `#section`. In-page links then use the real heights, so its values can be rough.
- `src/prerender.tsx` preloads the Geist file that the first screen uses.
- Artwork has smaller copies named after their width, such as `hero-1104.webp`. Export them again with the artwork.

## Search

`index.html` holds the page's title, description, social tags, and structured data. `public/sitemap.xml` lists the
landing page and the privacy policy. Keep the description the same in all three places in `index.html`.

## Visits and cookies

Google Analytics counts visits to the landing page and the privacy policy, in the "Buildkit" property. Nothing loads
from Google until a visitor accepts its cookies in `src/components/CookieBanner`, which only asks on
`https://buildkit.gg`. "Cookie settings" in the footer opens it again, on any host. `src/analytics.ts` has the
measurement ID. The docs and Storybook aren't counted. When what we count or who hosts the site changes, update the
privacy policy and its date.

## Motion

`src/components/FlowingLines` draws the lines behind the closing section with a WebGL shader. The shader and its still
load when the section comes near the screen, and the animation pauses off screen. The still shows instead when WebGL is
unavailable or the visitor prefers reduced motion.

## Security headers

`public/_headers` sets the response headers for the whole site. The landing page and the privacy policy have the same
content policy, written once for each: they can load only their own files and what Google Analytics needs. It blocks
inline scripts, inline `style` attributes in the prerendered HTML, and `data:` URLs, so update both copies in the same
change as anything that needs them.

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
