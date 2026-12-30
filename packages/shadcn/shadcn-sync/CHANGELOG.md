# Change Log - @buildkitgg/shadcn-sync

<!-- This log was last generated on Wed, 30 Dec 2026 09:23:26 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.3.0

Wed, 30 Dec 2026 09:23:26 GMT

### Minor changes

- Add --prefix, which puts a prefix on every class for components that run in other people's apps (ajcraswell@gmail.com)

## 0.2.1

Mon, 28 Dec 2026 01:19:09 GMT

### Patches

- Compiles the generated package with TypeScript 7.1.2 (ajcraswell@gmail.com)

## 0.2.0

Tue, 17 Nov 2026 06:56:03 GMT

### Minor changes

- Add --direction rtl, which has the shadcn CLI write logical classes for right-to-left apps (ajcraswell@gmail.com)

## 0.1.4

Mon, 16 Nov 2026 13:35:03 GMT

### Patches

- Link sync's build dependencies correctly when the temp folder is reached through a link, as it is on macOS
  (ajcraswell@gmail.com)

## 0.1.3

Mon, 16 Nov 2026 12:43:35 GMT

### Patches

- Leave the stylesheet imports out of the generated declarations, so an app that type-checks its dependencies with
  skipLibCheck off doesn't fail on .css modules (ajcraswell@gmail.com)

## 0.1.2

Mon, 16 Nov 2026 10:11:33 GMT

### Patches

- Export hooks and lib with a swappable cn, add --css tailwind, and work under pnpm's isolated layout, npm, Yarn and Bun
  without @types/react (ajcraswell@gmail.com)

## 0.1.1

Mon, 16 Nov 2026 06:51:41 GMT

### Patches

- Publish shadcn-sync to npm (ajcraswell@gmail.com)
