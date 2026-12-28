# Change Log - @buildkitgg/scaffolder

<!-- This log was last generated on Mon, 28 Dec 2026 01:19:09 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.9.2

Mon, 28 Dec 2026 01:19:09 GMT

### Patches

- Prompts and messages keep acronyms in a question's title, such as "UI library". (ajcraswell@gmail.com)

## 0.9.1

Tue, 22 Dec 2026 13:27:53 GMT

### Patches

- Updating files the scaffolder has just created no longer fails with EPERM and rolls back on Windows
  (ajcraswell@gmail.com)

## 0.9.0

Tue, 03 Nov 2026 11:33:32 GMT

### Minor changes

- Template packages can extend the catalog's templates and their own, ask the catalog's questions, and bring questions
  and pins of their own. create takes a package's question flags once the package is loaded. (ajcraswell@gmail.com)
- Add-on packages: defineAddonPack({ extends, addons, versions }) publishes add-ons for a catalog, add installs one by
  its package name, the lock records it in packs, and later commands and upgrade load it as they load template packages.
  (ajcraswell@gmail.com)
- Breaking: init, create's name before 0.6, is removed. The README has a Migrating from slots section for catalogs
  moving to questions. (ajcraswell@gmail.com)
- create offers setup steps once the project is applied: the add-ons' commands with setup: true, the install and a git
  repository with a first commit. --setup runs them without asking, --no-setup skips them, a failing step exits 6, and
  settings.setup picks the package manager and turns the install or git step off. (ajcraswell@gmail.com)

### Patches

- Keep the command when publishing: npm dropped a bin path that started with ./ (ajcraswell@gmail.com)
- fix: pass the anti-slop lint rules (ajcraswell@gmail.com)

## 0.8.0

Tue, 03 Nov 2026 02:41:57 GMT

### Minor changes

- Read slot:\<id> in an old config or lock as question:\<id>, and write the new form on the next apply. An upgrade lists
  each question the template gains as a new-question notice instead of asking it. (ajcraswell@gmail.com)
- checkCatalog checks gallery images: an https URL, or a path inside the package that the new files option confirms.
  catalog check confirms a template package's images are in its folder. (ajcraswell@gmail.com)

## 0.7.0

Tue, 03 Nov 2026 01:39:16 GMT

### Minor changes

- Breaking: templates ask an ordered list of questions instead of slots and optional add-ons. Questions can be shared by
  the catalog, templates can extend each other, bare npm: add-ons need no defineAddon, choices show why they can't be
  picked, and a required question with no default is a choose decision. defineSlot, slot, slot: requirements,
  Answers.slots and Answers.optional are removed. (ajcraswell@gmail.com)
- Env contributions take a `help` link, such as the provider's dashboard, which the wizard and the next steps show as
  "Get one at <url>". Catalog CI checks it's https (ajcraswell@gmail.com)
- Add-ons can conflict with any other add-on that provides a capability, with `conflicts: ["provides:orm"]`, and adding
  one that conflicts this way offers to replace the installed one (ajcraswell@gmail.com)
- Combination add-ons hold the glue between two choices, such as an auth library's adapter for an ORM: `joins` selects
  one when every add-on it names is selected, and removes it when one isn't (ajcraswell@gmail.com)
- Catalogs pin packages to exact versions or npm ranges, and write exact pins as exact, caret or tilde ranges. Add-ons
  say which package ranges they're written for, catalog CI checks the pins fit, and `catalog check --registry` checks
  each pin against npm (ajcraswell@gmail.com)

## 0.6.0

Fri, 30 Oct 2026 08:23:50 GMT

### Minor changes

- Add the scaffold command, which creates a project from @buildkitgg/catalog or any catalog or template package on npm.
  Product CLIs now create projects with create; init still works, unlisted, until 0.7. (ajcraswell@gmail.com)

## 0.5.0

Thu, 29 Oct 2026 23:24:24 GMT

### Minor changes

- JSON the engine writes is laid out as oxfmt and Prettier lay it out, for the new `printWidth` setting: short lists on
  one line, objects as they are written, and `package.json` as `JSON.stringify` writes it. A keyed append takes
  `order: { after, before }`. `match(value, cases)` branches on a render model or mode. Removing the last item of a
  one-line array no longer leaves a stray quote. (ajcraswell@gmail.com)

## 0.4.0

Thu, 29 Oct 2026 17:55:35 GMT

### Minor changes

- `pairwiseAnswers` returns a greedy covering array, so catalog CI and smoke tests plan far fewer answer sets for the
  same pairwise coverage. `requestArgv` takes a `preset` and writes `init --preset <id>` plus what differs from it, and
  takes the `catalog` so it writes `--without` for a default add-on the request leaves out and a full id where a short
  name is ambiguous; decision choices in the JSON envelope use the catalog of the version they plan with. `init`'s
  folder is relative to `--cwd`. On Windows, installing a template package and fetching an earlier catalog version work:
  the command line no longer quotes `npm.cmd`, which made npm look for its own code in the cache folder.
  (ajcraswell@gmail.com)

## 0.3.0

Thu, 29 Oct 2026 12:16:13 GMT

### Minor changes

- The init wizard asks for every environment variable the plan needs, optional ones included, and later commands ask
  only for required secrets that aren't set yet. `askSecrets` is now `askEnv`. Plans no longer list add-ons the project
  already has. Apply retries Windows file locks for longer, including when it releases its lock, so a held lock file no
  longer blocks the next command. A saved plan records the template package versions it was made with, and `init --plan`
  loads exactly those, so a newer release never runs before the plan is checked. (ajcraswell@gmail.com)

## 0.2.0

Thu, 29 Oct 2026 11:46:01 GMT

### Minor changes

- Add template packages. Anyone can publish templates for a product's catalog as an npm package (`definePack`), and
  `init @scope/name` installs one by name. The lock records each package's version and integrity, `upgrade` moves
  packages to their newest compatible version, and `catalog check` checks a package before it's published.
  (ajcraswell@gmail.com)

## 0.1.0

Thu, 29 Oct 2026 04:54:16 GMT

### Minor changes

- Add `seedBases: "stored"` to `defineSettings`. The lock keeps each seed's generated text, so `upgrade` merges your
  edits three-way even when the catalog version the project started from can't be fetched. (ajcraswell@gmail.com)
- First release: a plan-first scaffolding engine. Describe targets, templates, slots and add-ons in a catalog, and the
  engine plans, applies, adds to and upgrades projects without overwriting your edits. Build a product CLI with
  `createCli` from `@buildkitgg/scaffolder/cli`. (ajcraswell@gmail.com)

### Patches

- Type `engineVersion` as `string`. (ajcraswell@gmail.com)
