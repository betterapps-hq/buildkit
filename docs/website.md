# Buildkit.gg website

The static landing page lives in `apps/site`. VitePress renders guides and API reference at `/docs/`; Storybook is
deployed at `/storybook/`. The landing page links each package to its guide in the reference docs. API Extractor
discovers typed exports; API Documenter renders their signatures and source comments. VitePress renders the generated
Markdown.

## Local development

Run `pnpm --filter @buildkitgg/site dev` and `pnpm --filter @buildkitgg/behavior-storybook storybook` in separate
terminals. For reference docs, run `pnpm check:api`, `pnpm --filter @buildkitgg/docs generate`, then
`pnpm --filter @buildkitgg/docs dev`. The landing page links to these local servers during development.

## Cloudflare

A Cloudflare Worker named `buildkit-website` serves the site as static files, without any server code.
`apps/site/cloudflare.config.ts` has its name, domain and settings, and `apps/site/public/_headers` has its response
headers. The [site README](../apps/site/README.md#security-headers) explains the security headers.

The `Publish Buildkit website` workflow (`.github/workflows/website.yml`) runs on every push to `main`. It runs
`pnpm verify`, which builds the website, Storybook and reference docs, copies Storybook and the docs into the site's
`dist`, and deploys it with `cf deploy`. CI runs the same API check (`pnpm check:api`), and a package release waits for
CI to pass.

The deploy job uses the `website` environment in GitHub. It needs the `CLOUDFLARE_ACCOUNT_ID` variable and the
`CLOUDFLARE_API_TOKEN` secret, a token that can edit Workers in the account and Workers routes in the `buildkit.gg`
zone.

## Documentation boundaries

Public API signatures and doc comments are extracted from compiled declarations. These models can feed a reference
renderer without maintaining signature lists by hand. Package guides are generated from package READMEs. Reference pages
and their search index are generated during the build and ignored by Git. Usage guides and examples still need authored
explanations. CLI commands must be documented from command metadata or `--help`, rather than inferred from TypeScript
exports. Storybook's dev-domains section explains the CLI and Node integration; it does not execute terminal commands in
a page.

The reference site groups router-core, react-routing, React Router, and TanStack Router under **Routing**. Each
integration keeps its guide and API reference together. The generated dev-domains CLI reference belongs to the
dev-domains package navigation. See the [reference site development guide](../apps/docs/README.md) for the shared
navigation definition.

## Domain and visual identity

Cloudflare manages DNS and certificates for `buildkit.gg`. The domain belongs to the Worker, which creates its DNS
record on deploy. `www` has a proxied record of its own, and a redirect rule in the zone sends it to
`https://buildkit.gg` with the same path. The zone redirects HTTP to HTTPS. Use the `cf` CLI for changes to the zone.

The landing page uses Geist and Geist Mono. Its wordmark and favicon share a folded blue b. The **Landing v4** page in
[Pen](https://pen.dev) has the desktop and phone layouts and the source of the page's artwork.

## Landing page

The page explains Buildkit in two halves: app packages, then dev tools. Each section makes one point.

- **App packages** labels the parts of a sample app that a package runs, then lists every package by layer: TypeScript
  core, React bindings, and adapters. Every package links to its guide.
- **How a package fits your app** follows one dialog through its adapter, React bindings, and core.
- **Dev tools** gives the Scaffolder, dev domains, and shadcn sync a panel each. The API mocker and anti-slop rules come
  after them as smaller packages.

In the shadcn sync panel, picking an option adds its flag to the install command, such as `--style vega`. The other
samples are fixed. When a package's API, a CLI's wording, or shadcn sync's options change, update the sample that shows
it.

The site prerenders to static HTML. The lines behind the closing section move while they are on screen. Visitors who
prefer reduced motion or have WebGL disabled see a still.

## Privacy and visit counting

The privacy policy is at `/privacy`, and the footer links to it. Google Analytics counts visits to the landing page and
the privacy policy, but only on buildkit.gg and only after a visitor accepts its cookies. "Cookie settings" in the
footer changes the answer. The docs and Storybook aren't counted. The
[site README](../apps/site/README.md#visits-and-cookies) covers the code and when to update the policy.
