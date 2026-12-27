# Change Log - @buildkitgg/react-modals

<!-- This log was last generated on Sun, 27 Dec 2026 08:40:17 GMT and should not be manually modified. -->

<!-- Start content -->

## 2.0.0

Sun, 27 Dec 2026 08:40:17 GMT

### Major changes

- ModalRenderer now returns focus after a modal closes, for every adapter. Focus goes to the latest place that still
  takes it, so a confirmation opened from a menu item returns to the menu's button. Focus that has already moved stays
  where it is. Breaking for custom adapters: view.returnFocus is gone, so remove any code that returned focus with it
  (ajcraswell@gmail.com)

## 1.0.1

Tue, 03 Nov 2026 11:33:32 GMT

### Patches

- fix: pass the anti-slop lint rules (ajcraswell@gmail.com)
- Bump @buildkitgg/modal-core to v0.2.1

## 1.0.0

Fri, 23 Oct 2026 00:34:48 GMT

### Major changes

- Modal title, body and footer slots accept React nodes and live components. The update method patches slots,
  presentation, close observers and custom state under data. Custom adapters render resolved slots, and dialogs support
  explicit accessible names. (ajcraswell@gmail.com)
- Bump @buildkitgg/modal-core to v0.2.0

## 0.1.1

Thu, 22 Oct 2026 20:48:41 GMT

### Patches

- Refresh dependencies and verify compatibility with React 19.3 and Vitest 5. (ajcraswell@gmail.com)
- Update repository metadata for packages grouped by core, React, UI integrations, and tooling. (ajcraswell@gmail.com)
- Bump @buildkitgg/modal-core to v0.1.1

## 0.1.0

Sat, 17 Oct 2026 21:18:16 GMT

### Minor changes

- Introduce typed modal management with guarded dismissal, async forms, and interchangeable UI adapters.
  (ajcraswell@gmail.com)
- Bump @buildkitgg/modal-core to v0.1.0
