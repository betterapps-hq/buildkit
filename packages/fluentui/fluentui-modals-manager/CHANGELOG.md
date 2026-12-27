# Change Log - @buildkitgg/fluentui-modals-manager

<!-- This log was last generated on Sun, 27 Dec 2026 08:40:17 GMT and should not be manually modified. -->

<!-- Start content -->

## 2.0.0

Sun, 27 Dec 2026 08:40:17 GMT

### Major changes

- Closing a confirmation opened from a menu item returns focus to the menu's button instead of losing it. Focus that the
  answer has already moved stays where it is. Content outside the app's root, such as notifications, is available to
  screen readers again after the last dialog closes. Breaking for custom adapters: view.returnFocus is gone, because
  ModalRenderer returns focus (ajcraswell@gmail.com)
- Bump @buildkitgg/react-modals to v2.0.0

## 1.0.3

Tue, 03 Nov 2026 11:33:33 GMT

### Patches

- fix: pass the anti-slop lint rules (ajcraswell@gmail.com)
- Bump @buildkitgg/react-modals to v1.0.1

## 1.0.2

Tue, 03 Nov 2026 01:39:16 GMT

### Patches

- Update dependencies and regenerate Base UI sources with the current shadcn generator. (noreply@anthropic.com)

## 1.0.1

Thu, 29 Oct 2026 04:54:16 GMT

### Patches

- Require @fluentui/react-components 9.74.11 or later. (ajcraswell@gmail.com)

## 1.0.0

Fri, 23 Oct 2026 00:34:48 GMT

### Major changes

- Modal title, body and footer slots accept React nodes and live components. The update method patches slots,
  presentation, close observers and custom state under data. Custom adapters render resolved slots, and dialogs support
  explicit accessible names. (ajcraswell@gmail.com)
- Bump @buildkitgg/react-modals to v1.0.0

## 0.1.1

Thu, 22 Oct 2026 20:48:42 GMT

### Patches

- Refresh dependencies and verify compatibility with React 19.3 and Vitest 5. (ajcraswell@gmail.com)
- Update repository metadata for packages grouped by core, React, UI integrations, and tooling. (ajcraswell@gmail.com)
- Bump @buildkitgg/react-modals to v0.1.1

## 0.1.0

Sat, 17 Oct 2026 21:18:16 GMT

### Minor changes

- Introduce typed modal management with guarded dismissal, async forms, and interchangeable UI adapters.
  (ajcraswell@gmail.com)
- Bump @buildkitgg/react-modals to v0.1.0
