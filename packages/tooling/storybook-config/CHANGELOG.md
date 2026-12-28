# Change Log - @buildkitgg/storybook-config

<!-- This log was last generated on Mon, 28 Dec 2026 02:02:41 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.3.1

Mon, 28 Dec 2026 02:02:41 GMT

### Patches

- defineMain takes the framework's options without its name, and keeps the framework it already sets.
  (ajcraswell@gmail.com)

## 0.3.0

Mon, 28 Dec 2026 01:19:09 GMT

### Minor changes

- Moves to Storybook 11.1, which apps must install too, with TypeScript 5.9, 6, or 7.1 or later. Set the sidebar order
  with storySorts in main, because Storybook no longer reads storySort from the preview. Builds no longer write
  project.json, because collecting it could hang them on Windows (ajcraswell@gmail.com)

## 0.2.1

Sun, 27 Dec 2026 03:17:04 GMT

### Patches

- Accessibility checks now run on every story, in Storybook and in story tests. Before, the panel appeared but nothing
  was checked (ajcraswell@gmail.com)

## 0.2.0

Mon, 09 Nov 2026 01:42:21 GMT

### Minor changes

- Name the framework and addons by path so apps under pnpm don't install them, let defineMain take a config without a
  framework, and drop the Chromatic addon from the base (ajcraswell@gmail.com)

## 0.1.0

Tue, 03 Nov 2026 11:33:32 GMT

### Minor changes

- feat(storybook-config): publish the shared Storybook config (ajcraswell@gmail.com)

### Patches

- fix: pass the anti-slop lint rules (ajcraswell@gmail.com)
