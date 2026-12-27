# Buildkit.gg website

The static landing page lives in `apps/site`. VitePress renders guides and API reference at `/docs/`; Storybook is
deployed at `/storybook/`. The landing page links each package to its guide in the reference docs. API Extractor
discovers typed exports; API Documenter renders their signatures and source comments. VitePress renders the generated
Markdown.

## Local development

Run `pnpm --filter @buildkitgg/site dev` and `pnpm --filter @buildkitgg/behavior-storybook storybook` in separate
terminals. For reference docs, run `pnpm check:api`, `pnpm --filter @buildkitgg/docs generate`, then
`pnpm --filter @buildkitgg/docs dev`. The landing page links to these local servers during development.

## GitHub Pages

The `Publish Buildkit website` workflow (`.github/workflows/pages.yml`) runs on every push to `main`. It runs
`pnpm verify`, which also builds Storybook, then builds the website and reference docs for the configured Pages URL,
copies Storybook and the docs into the site's `dist`, uploads it as one artifact, and deploys it through the
`github-pages` environment. Deployment uses GitHub's Pages OIDC token, without a personal access token. CI runs the same
API check (`pnpm check:api`), and a package release waits for CI to pass.

Before the first deployment, select **GitHub Actions** as the repository's Pages source. Configure **buildkit.gg** as
the custom domain in Pages settings, verify domain ownership, and apply the DNS records described in
[GitHub's custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
Enable HTTPS once GitHub has issued the certificate. Custom-workflow deployments use the repository's domain setting; a
checked-in CNAME file does not configure it.

The workflow reads the configured Pages base path, so assets and Storybook links also work at the default `/buildkit/`
project URL. Canonical and social URLs target buildkit.gg. A local build never deploys or changes DNS.

## Security policies

GitHub Pages can't send custom response headers, so the landing page carries its content security policy and referrer
policy as meta tags. See the [site README](../apps/site/README.md#security) for what the policy allows. It covers only
the landing page. The reference docs and Storybook use inline scripts and have no policy of their own.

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

GitHub Pages hosts the site, and Cloudflare manages DNS for `buildkit.gg`: the apex and `www` records point at GitHub
Pages as DNS-only records. To set the domain up again, configure the custom domain in GitHub first, then point the
records at GitHub Pages in Cloudflare. Keep them DNS-only during GitHub's domain and certificate verification, then
verify HTTPS and the canonical redirect. Use the Cloudflare `cf` CLI for DNS changes.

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
