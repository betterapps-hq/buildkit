# Change Log - @buildkitgg/shadcn-modals-manager

<!-- This log was last generated on Sun, 27 Dec 2026 08:40:17 GMT and should not be manually modified. -->

<!-- Start content -->

## 3.0.0

Sun, 27 Dec 2026 08:40:17 GMT

### Major changes

- Closing a confirmation opened from a menu item returns focus to the menu's button instead of losing it, with Base UI
  and Radix. Focus that the answer has already moved stays where it is. Breaking for custom Base UI dialogs:
  DialogContent always receives finalFocus={false}, not a function (ajcraswell@gmail.com)
- Bump @buildkitgg/react-modals to v2.0.0
- Bump @buildkitgg/fluentui-modals-manager to v2.0.0

## 2.0.0

Tue, 17 Nov 2026 00:45:49 GMT

### Major changes

- Peer on the app's generated @buildkitgg/shadcn from shadcn-sync instead of @buildkitgg/shadcn-baseui-kit. The
  styles.css export and the ShadcnLocalizationProvider labels are gone: components bring their own CSS, and labels come
  from manager or per-modal options (ajcraswell@gmail.com)

## 1.1.4

Mon, 09 Nov 2026 00:02:03 GMT

### Patches

- Accept every kit style up to 1.x as the shadcn-baseui-kit peer, including 0.5. (ajcraswell@gmail.com)

## 1.1.3

Tue, 03 Nov 2026 11:33:32 GMT

### Patches

- fix: pass the anti-slop lint rules (ajcraswell@gmail.com)
- Bump @buildkitgg/react-modals to v1.0.1
- Bump @buildkitgg/fluentui-modals-manager to v1.0.3

## 1.1.2

Tue, 03 Nov 2026 01:39:16 GMT

### Patches

- Accept @buildkitgg/shadcn-baseui-kit 0.4 as a peer, so installing a current style no longer warns
  (ajcraswell@gmail.com)
- Bump @buildkitgg/fluentui-modals-manager to v1.0.2

## 1.1.1

Thu, 29 Oct 2026 04:54:16 GMT

### Patches

- Bump @buildkitgg/fluentui-modals-manager to v1.0.1

## 1.1.0

Fri, 23 Oct 2026 04:27:43 GMT

### Minor changes

- Add shared localization, RTL support, configurable class merging, and separate compiled and Tailwind source CSS
  entries. (acraswell@users.noreply.github.com)

## 1.0.0

Fri, 23 Oct 2026 00:34:48 GMT

### Major changes

- Modal title, body and footer slots accept React nodes and live components. The update method patches slots,
  presentation, close observers and custom state under data. Custom adapters render resolved slots, and dialogs support
  explicit accessible names. (ajcraswell@gmail.com)
- Bump @buildkitgg/react-modals to v1.0.0
- Bump @buildkitgg/fluentui-modals-manager to v1.0.0

## 0.2.0

Thu, 22 Oct 2026 20:48:35 GMT

### Minor changes

- Use the application-selected component kit as a required peer dependency so managers inherit the installed style.
  BREAKING: apps must explicitly install a named style through the kit dependency alias; the kit is no longer a
  transitive dependency. See docs/shadcn/migration.md. (41898282+github-actions[bot]@users.noreply.github.com)
- Bump @buildkitgg/react-modals to v0.1.1
- Bump @buildkitgg/fluentui-modals-manager to v0.1.1

### Patches

- Refresh dependencies and verify compatibility with React 19.3 and Vitest 5. (ajcraswell@gmail.com)
- Update repository metadata for packages grouped by core, React, UI integrations, and tooling. (ajcraswell@gmail.com)

## 0.1.0

Sat, 17 Oct 2026 21:18:16 GMT

### Minor changes

- Introduce typed modal management with guarded dismissal, async forms, and interchangeable UI adapters.
  (ajcraswell@gmail.com)
- Bump @buildkitgg/react-modals to v0.1.0
- Bump @buildkitgg/fluentui-modals-manager to v0.1.0
