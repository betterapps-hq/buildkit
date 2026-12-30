# Change Log - @buildkitgg/catalog

<!-- This log was last generated on Wed, 30 Dec 2026 09:23:26 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.7.2

Wed, 30 Dec 2026 09:23:26 GMT

### Patches

- New apps with translations pass Oxlint 1.100, which has a new rule for looking something up in a list
  (ajcraswell@gmail.com)

## 0.7.1

Mon, 28 Dec 2026 03:43:22 GMT

### Patches

- A new app's CI runs on Node 26. Apps still work on Node 24. (ajcraswell@gmail.com)

## 0.7.0

Mon, 28 Dec 2026 01:19:09 GMT

### Minor changes

- New apps start with Buildkit's lint rules, TypeScript utilities, and tests with Vitest and Testing Library. shadcn and
  Fluent UI come with light and dark themes, dialogs and alerts, and their fields can use TanStack Form or React Hook
  Form. A new question adds a stable local URL with dev-domains. Apps also move to pnpm 12.31, Oxfmt 0.84 and a newer
  React Compiler. (ajcraswell@gmail.com)
- New apps can start with Fluent UI and TanStack Form fields: answer the UI library question, or pass --ui fluentui.
  Existing apps can run buildkit upgrade, then buildkit add fluentui. (ajcraswell@gmail.com)
- New apps can start with shadcn on Base UI, Tailwind CSS and TanStack Form fields: answer the UI library question, or
  pass --ui shadcn. Existing apps can run buildkit upgrade, then buildkit add shadcn. (ajcraswell@gmail.com)
- Bump @buildkitgg/scaffolder to v0.9.2

## 0.6.1

Tue, 22 Dec 2026 13:27:53 GMT

### Patches

- Bump @buildkitgg/scaffolder to v0.9.1

## 0.6.0

Wed, 04 Nov 2026 03:09:03 GMT

### Minor changes

- New apps get caret ranges, such as ^19.3.1, so they take fixes without an upgrade. @buildkitgg/cli stays pinned
  exactly. (ajcraswell@gmail.com)

## 0.5.0

Tue, 03 Nov 2026 11:50:50 GMT

### Minor changes

- The app template offers pnpm install and pnpm build as setup steps after create, with pnpm whichever package manager
  ran the CLI, and describes itself for a gallery with tags and links. The localization choice has a hint, and the i18n
  add-on says which Lingui versions it's written for. (ajcraswell@gmail.com)

## 0.4.1

Tue, 03 Nov 2026 11:33:32 GMT

### Patches

- fix: pass the anti-slop lint rules (ajcraswell@gmail.com)
- Bump @buildkitgg/scaffolder to v0.9.0

## 0.4.0

Tue, 03 Nov 2026 03:52:39 GMT

### Minor changes

- Remove the better-apps-deploy, sql and better-auth add-ons and the saas preset, so the catalog uses no Better Apps
  packages (ajcraswell@gmail.com)

## 0.3.1

Tue, 03 Nov 2026 02:41:57 GMT

### Patches

- Bump @buildkitgg/scaffolder to v0.8.0

## 0.3.0

Tue, 03 Nov 2026 01:39:16 GMT

### Minor changes

- Ask the database, sign-in and localization as questions with the same ids, so --database, --auth and --no-auth keep
  working. The SQL add-on conflicts with other database add-ons, and Better Auth needs one. (ajcraswell@gmail.com)
- Bump @buildkitgg/scaffolder to v0.7.0

### Patches

- Use @better-apps/identity-better-auth, the Better Auth identity adapter's new name, in the better-auth add-on
  (ajcraswell@gmail.com)

## 0.2.1

Fri, 30 Oct 2026 08:23:50 GMT

### Patches

- Say buildkit create, not buildkit init, in the README. (ajcraswell@gmail.com)
- Bump @buildkitgg/scaffolder to v0.6.0

## 0.2.0

Thu, 29 Oct 2026 23:24:24 GMT

### Minor changes

- Apps format `package.json`, `tsconfig.json` and `buildkit.jsonc` with oxfmt like their other files, and no longer need
  `allowImportingTsExtensions`: generated files and starter configs import app modules without extensions. The
  translations check runs in CI before the build. (ajcraswell@gmail.com)
- Bump @buildkitgg/scaffolder to v0.5.0

## 0.1.0

Thu, 29 Oct 2026 17:55:35 GMT

### Minor changes

- First release: Buildkit's scaffolding catalog. A TanStack Start target with server-rendered and single-page modes, the
  `app` template, and add-ons for CI, a SQL database through Better Apps, Better Auth sign-in and Lingui localization,
  plus Better Apps deploy wiring. (ajcraswell@gmail.com)
- Bump @buildkitgg/scaffolder to v0.4.0
