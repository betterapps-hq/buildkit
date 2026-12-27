export const packages = [
  {
    name: "configuration-core",
    group: "Core",
    summary: "Typed configuration with provider evaluation, safe defaults, and optional developer overrides.",
    code: 'const config = createConfiguration({ defaults: { exports: false }, context: {} })\nawait config.refresh()\nconfig.get("exports")',
    api: [
      "createConfiguration(options): infer setting keys, values, and targeting context.",
      "refresh / setContext: evaluate settings and ignore superseded responses.",
      "override / reset / resetAll: manage explicit developer overrides.",
      "getSetting / getSnapshot / subscribe: read stable observable state."
    ],
    notes:
      "The application owns client lifecycle. Providers supply evaluated values; overrides use preferences internally. No ECS or vendor SDK dependency.",
    example: "react-react-configuration--defaults-and-loading"
  },
  {
    name: "react-configuration",
    group: "React",
    summary: "Provider-free React subscriptions for typed configuration.",
    code: 'import { createConfiguration } from "@buildkitgg/react-configuration"\n\nexport const config = createConfiguration({\n  defaults: { exports: false }, context: {}\n})\n\nfunction ExportStatus() {\n  const { value } = config.useSetting("exports")\n  return <p>{value ? "Available" : "Unavailable"}</p>\n}\n\n// Core commands also work outside React.\nconfig.get("exports")',
    api: [
      "createConfiguration(options): return core commands and bound React hooks.",
      "config.useSetting(key): subscribe to one typed setting and its source.",
      "config.useConfiguration(): subscribe to values, context, load state, and errors."
    ],
    notes:
      "The application owns client lifecycle. Providers supply evaluated values; overrides use preferences internally. No ECS or vendor SDK dependency.",
    example: "react-react-configuration--defaults-and-loading"
  },

  {
    name: "dev-domains",
    group: "Tooling",
    summary: "Stable local HTTPS domains for applications, Storybook, and Git worktrees, built on Portless.",
    code: "npm install --save-dev @buildkitgg/dev-domains\n\nnpx @buildkitgg/dev-domains detect\nnpx @buildkitgg/dev-domains urls\nnpx @buildkitgg/dev-domains setup\nnpx @buildkitgg/dev-domains run",
    api: [
      "defineConfig(config): author validated, typed endpoint configuration.",
      "getEndpoint(service, cwd?): resolve an endpoint from Node tooling without starting a server.",
      "playwrightServer(service, cwd?): connect Playwright to a dedicated E2E endpoint.",
      "CLI: detect, urls, init, setup, run, status, doctor, tunnel, and schema."
    ],
    notes:
      "This is a Node.js development tool. The examples explain terminal workflows; they do not start proxies, trust certificates, or run commands in the browser. Portless handles local routing and HTTPS. Application data and cloud resources remain under your control.",
    example: "tooling-dev-domains--setup"
  },
  {
    name: "cli",
    group: "Tooling",
    summary: "The buildkit CLI: create, extend and upgrade Buildkit apps.",
    code: "npx @buildkitgg/cli create app my-app\n\n# Inside the app\npnpm buildkit add i18n\npnpm buildkit upgrade\npnpm buildkit check",
    api: [
      "create [template] [folder]: in a terminal, ask the questions, show the plan, and write after one confirmation. --yes skips the prompts.",
      "add / config set: add an add-on, answer a question later, or change an option.",
      "upgrade / sync / check: merge template fixes into your code, or fail when generated files drift.",
      "runBuildkit(argv, options): run one command from your own tools and get its exit code."
    ],
    notes:
      "Requires Node.js 24 or later. Its template and add-ons come from @buildkitgg/catalog, which it installs. New apps pin the CLI as a dev dependency, so later commands run through pnpm inside the project. Without a terminal, a command plans and writes nothing unless you pass --yes or apply a reviewed plan with --plan. With --json, planning commands print one JSON envelope, and read commands such as status print their own JSON.",
    example: "tooling-cli--create-an-app"
  },
  {
    name: "scaffolder",
    group: "Tooling",
    summary: "Review planned changes before applying them, and upgrade generated projects while preserving your edits.",
    code: 'import catalog from "@acme/catalog"\nimport { defineSettings } from "@buildkitgg/scaffolder"\nimport { createCli } from "@buildkitgg/scaffolder/cli"\nimport { runMain } from "citty"\n\nawait runMain(createCli({\n  name: "acme",\n  version: "1.0.0",\n  catalog,\n  settings: defineSettings({ product: "acme" })\n}))',
    api: [
      "defineCatalog: targets, add-ons, questions and templates, each with its own define helper.",
      "plan(options): turn answers into operations, decisions and conflicts, with a fingerprint.",
      "scaffold <package> [folder]: after npm install -g @buildkitgg/scaffolder, create a project from any catalog or template package.",
      "createCli / runCli: create, add, config, upgrade, sync, check and more, with a wizard generated from the catalog.",
      "definePack: publish templates for a catalog as an npm package.",
      "checkCatalog / pairwiseAnswers: find broken references and plan every pair of answers in CI."
    ],
    notes:
      "Requires Node.js 24 or later. Until 1.0, minor versions may change the catalog and manifest types. The engine creates a path only if it's absent, and overwrites or deletes only while a file still matches what it last wrote; anything else is a conflict that --yes can't answer.",
    example: "tooling-scaffolder--writing-a-catalog"
  },
  {
    name: "preferences-core",
    group: "Core",
    summary: "Typed defaults, overrides, persistence, and JSON backup without a framework dependency.",
    code: 'import { createPreferences } from "@buildkitgg/preferences-core"\n\ntype Preferences = { pageSize: number; name: string }\nconst preferences = createPreferences<Preferences>({\n  defaults: { pageSize: 25 },\n  storage: "localStorage",\n  key: "my-app-preferences"\n})\npreferences.set("pageSize", 50)\npreferences.get("name") // string | undefined\npreferences.reset("pageSize")',
    api: [
      "createPreferences(options): infer types from defaults or supply a generic.",
      "get / set / reset / resetAll: read values, set overrides, restore defaults.",
      "subscribe / getSnapshot: observe immutable snapshots.",
      "exportJson / importJson: export overrides; merge or replace atomically.",
      "dispose: disconnect factory-owned persistence and listeners."
    ],
    notes:
      "localStorage synchronizes same-origin tabs. sessionStorage is tab-specific. A key is required when storage is enabled. JSON receives basic checks against defaults; TypeScript unions and unknown keys are not runtime schemas.",
    example: "react-react-preferences--defaults-and-reset"
  },
  {
    name: "theme-core",
    group: "Core",
    summary: "System, light, and dark selection, or themes you declare, with an explicit application default.",
    code: 'import { createThemeStore } from "@buildkitgg/theme-core"\nimport { connectBrowserTheme } from "@buildkitgg/theme-core/browser"\n\nconst theme = createThemeStore({ defaultTheme: "system" })\nconst stop = connectBrowserTheme(theme, { storageKey: "my-app-theme" })\ntheme.setTheme("dark")\ntheme.reset() // Restore the app default.\nstop() // Disconnect browser effects.',
    api: [
      "createThemeStore(options): create isolated theme state.",
      "setTheme / reset: select a theme or remove the override.",
      "getSnapshot / subscribe: observe selection and resolved appearance.",
      "setSystemThemes: choose the light and dark themes that system follows.",
      "connectBrowserTheme: optional device, storage, and element integration.",
      "getThemeInitScript(options): first-paint script for an element binding."
    ],
    notes:
      "Core does not apply styling. Pass element to keep a class or attribute on the page in step with the store. Persistence is internal. Use a UI adapter for rendering. Create stores per server request; systemTheme supplies the initial server resolution.",
    example: "fluent-ui-fluentui-theme--system"
  },
  {
    name: "react-preferences",
    group: "React",
    summary: "Typed React subscriptions to an application-owned preferences store.",
    code: 'import { usePreference } from "@buildkitgg/react-preferences"\nimport { preferences } from "./preferences"\n\nfunction PageSize() {\n  const [size, setSize] = usePreference(preferences, "pageSize")\n  return <button onClick={() => setSize(50)}>{size}</button>\n}',
    api: ["usePreference(store, key): typed value and setter.", "usePreferences(store): the whole effective snapshot."],
    notes:
      "React 19 is a peer dependency. No provider is required. Hooks use useSyncExternalStore; per-key hooks currently subscribe to the whole store.",
    example: "react-react-preferences--defaults-and-reset"
  },
  {
    name: "react-theme",
    group: "React",
    summary: "Provider-free React bindings for Buildkit theme stores.",
    code: 'import { useTheme } from "@buildkitgg/react-theme"\nimport { theme } from "./theme"\n\nfunction Appearance() {\n  const { theme: selected, resolvedTheme, setTheme, reset } = useTheme(theme)\n  return <button onClick={reset}>Reset {selected} theme</button>\n}',
    api: [
      "useTheme(store): returns theme, resolvedTheme, colorScheme, systemThemes, setTheme, setSystemThemes, isTheme and reset."
    ],
    notes:
      "React 19 is a peer dependency. The hook subscribes but does not start browser effects. Use the adapter lifecycle. Fluent UI still needs its native styling provider.",
    example: "shadcn-shadcn-theme--appearance"
  },
  {
    name: "shadcn-theme",
    group: "shadcn",
    summary: "Theme selection for shadcn components, from shadcn-sync or the shadcn registry.",
    code: 'import { createShadcnTheme, useTheme } from "@buildkitgg/shadcn-theme"\n\nexport const theme = createShadcnTheme({\n  defaultTheme: "system",\n  storageKey: "my-app-theme"\n})\nconst stop = theme.start() // At browser startup.\n// Call stop() at teardown.\n\nfunction ThemeLabel() {\n  const { resolvedTheme } = useTheme(theme)\n  return <span>{resolvedTheme}</span>\n}',
    api: [
      "createShadcnTheme(options): isolated theme with optional persistence.",
      "useTheme(store): read the current theme and update it from a React component.",
      "start(): apply each theme's classes and color-scheme, and follow class changes outside React; returns cleanup.",
      "setTheme / reset: choose appearance or restore the default.",
      "getThemeInitScript(options): first-paint script; use matching options and a CSP nonce."
    ],
    notes:
      "React is a peer dependency. Supply your own CSS and tokens using the .dark convention, or declare themes with their own classes. Use one instance per document. Construction has no browser effects.",
    example: "shadcn-shadcn-theme--appearance"
  },
  {
    name: "fluentui-theme",
    group: "Fluent UI",
    summary: "Fluent UI v9 themes with external state, custom tokens, and native portal support.",
    code: 'import { createFluentTheme, FluentThemeProvider } from "@buildkitgg/fluentui-theme"\n\nexport const theme = createFluentTheme({\n  defaultTheme: "system", // Or "dark" for a dark-first app.\n  storageKey: "my-app-theme",\n  storage: "localStorage"\n})\n\nexport function App() {\n  return <FluentThemeProvider store={theme}><YourApp /></FluentThemeProvider>\n}\n\ntheme.setTheme("dark") // Works outside React too.\ntheme.reset() // Restore the app default.',
    api: [
      "createFluentTheme(options): accepts complete lightTheme and darkTheme token objects, or declared themes with their own.",
      "FluentThemeProvider: native Fluent context with automatic connection cleanup.",
      "useTheme(store): theme, resolvedTheme, setTheme and reset.",
      "element option: keep .dark or another marker on the page in step, for CSS-first code.",
      "start(): optional manual lifecycle outside React."
    ],
    notes:
      "Fluent UI v9, React 19 and React DOM 19 are peers supplied by the app. The provider supplies styling; selection is external. Use Fluent's createLightTheme/createDarkTheme or extend its web themes for custom tokens. Browser preferences restore after mount, so SSR must account for possible appearance changes.",
    example: "fluent-ui-fluentui-theme--system"
  },
  {
    name: "modal-core",
    group: "Core",
    summary: "Framework-independent modal stacks, typed results, updates, and cleanup.",
    code: 'import { createModalStore } from "@buildkitgg/modal-core"\n\nconst modals = createModalStore<string>()\nconst handle = modals.open({\n  defaultResult: false,\n  createContent: () => "Delete draft?"\n})\nhandle.close(true)\nconst confirmed = await handle\n// A renderer calls entry.finishExit() after its exit animation.',
    api: [
      "createModalStore<TContent>(): isolated observable stack.",
      "open(): awaitable handle with close, dismiss, update and isActive.",
      "closeAll(): dismiss the stack, preserving entries for exit.",
      "clear / dispose: settle pending results and remove entries."
    ],
    notes:
      "Core does not import React, access the DOM, or schedule animation timers. Closing a parent dismisses its descendants. IDs remain reserved until exit completes. Results are set once. Snapshots are immutable; content is opaque. Server snapshots are empty.",
    example: "core-modal-core--lifecycle"
  },
  {
    name: "react-modals",
    group: "React",
    summary: "React subscriptions, typed modal definitions, and shared confirm/alert helpers.",
    code: 'import { createModalManager, ModalRenderer } from "@buildkitgg/react-modals"\n\nexport const modals = createModalManager({\n  adapter: { Surface: YourSurface }\n})\n// Mount once: <ModalRenderer manager={modals} />\nconst confirmed = await modals.confirm({ title: "Delete draft?" })\n// Use a UI package for a built-in adapter.',
    api: [
      "createModalManager({ labels?, adapter? }): open, alert, confirm and createModal.",
      "createModal({ initialState, render, defaultResult }): inferred state, opening overrides and typed results.",
      "controls.update / submit: typed state changes and async completion with retryable errors.",
      "beforeDismiss(data): optional guard for unsaved changes.",
      "useModals(manager): reactive snapshot without a context provider.",
      "ModalRenderer: one host, nested rendering and unmount cleanup."
    ],
    notes:
      "Mount one renderer per manager. Calls can originate outside React. Components receive data, controls, isPending and error. Results default to state plus null; typed components or generics can specify another result. Explicit close and host teardown bypass guards. The host clears on unmount and tolerates StrictMode reconnects. A custom surface owns accessibility and calls finishExit.",
    example: "react-react-modals--native-dialog"
  },
  {
    name: "shadcn-modals-manager",
    group: "shadcn",
    summary: "Managed shadcn dialogs with a default renderer and optional Base UI or Radix registry components.",
    code: 'import { createModalManager, ModalRenderer } from "@buildkitgg/shadcn-modals-manager"\n\nexport const modals = createModalManager()\n\n<ModalRenderer manager={modals} />\n\nawait modals.alert({ title: "Changes saved" })',
    api: [
      "createModalManager({ labels?, adapter? }): the same typed contract as the Fluent manager.",
      "ModalRenderer: renders the manager's adapter; requires only manager.",
      "adapter: baseUiComponents(...) or radixComponents(...) binds your registry components once.",
      "surfaceProps: portable className and style options."
    ],
    notes:
      "The default adapter renders the app's @buildkitgg/shadcn, built by shadcn-sync with --base base, so there's no stylesheet to import. For Radix or registry components, pass an adapter to createModalManager using the matching helper. The standard ModalRenderer stays the same. Each manager retains its own adapter, which overrides the package default. React and React DOM are peers. Styles, UI providers and custom form controls remain application setup.",
    example: "shadcn-shadcn-modals-manager--confirmation"
  },
  {
    name: "fluentui-modals-manager",
    group: "Fluent UI",
    summary: "Managed Fluent UI dialogs with typed inputs and results.",
    code: 'import { createModalManager, ModalRenderer } from "@buildkitgg/fluentui-modals-manager"\n\nexport const modals = createModalManager()\n// Mount inside your existing FluentProvider:\n<ModalRenderer manager={modals} />\n\nconst confirmed = await modals.confirm({\n  title: "Delete draft?",\n  confirmLabel: "Delete",\n  cancelLabel: "Keep draft"\n})',
    api: [
      "createModalManager({ labels?, adapter? }): the same typed contract as the shadcn manager.",
      "ModalRenderer: renders the manager's adapter; Fluent dialogs and motion by default.",
      "labels: application defaults for confirm, cancel and close buttons."
    ],
    notes:
      "React, React DOM and Fluent UI v9 are peer dependencies. Mount the renderer inside your FluentProvider for theme and portal support. Modal state, results, updates and confirmation semantics are shared with the shadcn adapter.",
    example: "fluent-ui-fluentui-modals-manager--confirmation"
  },
  {
    name: "fluentui-react-hook-form",
    group: "Fluent UI",
    summary: "Fluent UI fields for React Hook Form, with labels, errors, and focus handled.",
    code: 'import { ComboboxField } from "@buildkitgg/fluentui-react-hook-form"\n\n<ComboboxField\n  form={form}\n  name="city"\n  label="City"\n  required="Choose a city"\n  options={cities}\n/>',
    api: [
      "form and name: what useForm returned, and a field in it that holds the control’s kind of value.",
      "label, hint, and required: give required a message to show when the field is empty.",
      "rules, defaultValue, and shouldUnregister: as on React Hook Form’s Controller.",
      "disabled: locks the field but keeps its value in the submitted data.",
      "fieldProps: anything else for Fluent’s Field.",
      "Other props are the Fluent control’s own. onChange runs with the new value."
    ],
    notes:
      "There’s a field for each Fluent form control, named after it: CheckboxField, ComboboxField, DatePickerField, DropdownField, InputField, RadioGroupField, RatingField, SliderField, SpinButtonField, SwitchField, TagPickerField, TextareaField, and TimePickerField. React Hook Form, Fluent UI v9, and its date and time picker packages are peer dependencies. Render fields inside your FluentProvider.",
    example: "fluent-ui-fluentui-react-hook-form--playground"
  },
  {
    name: "fluentui-tanstack-form",
    group: "Fluent UI",
    summary: "Fluent UI fields for TanStack Form, with labels, errors, and focus handled.",
    code: 'import { ComboboxField } from "@buildkitgg/fluentui-tanstack-form"\n\n<ComboboxField\n  form={form}\n  name="city"\n  label="City"\n  required="Choose a city"\n  options={cities}\n/>',
    api: [
      "form and name: what useForm returned, and a field in it that holds the control’s kind of value.",
      "label, hint, and required: give required a message to show when the field is empty.",
      "validators, listeners, asyncDebounceMs, and defaultValue: as on TanStack Form’s form.Field.",
      "disabled: locks the field but keeps its value in the submitted data.",
      "fieldProps: anything else for Fluent’s Field.",
      "Other props are the Fluent control’s own. onChange runs with the new value."
    ],
    notes:
      "The fields are the same as in fluentui-react-hook-form. They also do what TanStack Form leaves to you: focus the first invalid field after a failed submit, and clear an error as soon as the field is corrected. TanStack Form, Fluent UI v9, and its date and time picker packages are peer dependencies. Render fields inside your FluentProvider.",
    example: "fluent-ui-fluentui-tanstack-form--playground"
  },
  {
    name: "fluentui-form-controls",
    group: "Fluent UI",
    summary: "Fluent UI’s form controls, each with a plain value and onChange, for any form library.",
    code: 'import { ControlledTimePicker } from "@buildkitgg/fluentui-form-controls"\n\n// Inside React Hook Form\'s Controller:\n<Field label="Start time" required validationMessage={fieldState.error?.message}>\n  <ControlledTimePicker {...field} />\n</Field>',
    api: [
      "ControlledCombobox, ControlledDropdown, and ControlledTagPicker: choices from options, with text that follows the value.",
      "ControlledDatePicker: shows an error once someone has had a chance to choose, not on opening.",
      "ControlledRadioGroup: takes focus after a failed submit, and blurs as one control.",
      "ControlledRating: label, hint, and error from Field, plus disabled.",
      "ControlledSpinButton: saves a typed number before it reports a blur.",
      "ControlledTimePicker: shows its starting time and can be cleared.",
      "ControlledCheckbox, ControlledInput, ControlledSlider, ControlledSwitch, and ControlledTextarea: the value itself, not an event.",
      "ControlledField: any of these in Fluent’s Field, for building fields for another form library."
    ],
    notes:
      "For React Hook Form or TanStack Form, start with fluentui-react-hook-form or fluentui-tanstack-form, which build on these. There’s no form library dependency. Fluent UI v9 and its date and time picker packages are peer dependencies. Render controls inside your FluentProvider.",
    example: "fluent-ui-fluentui-form-controls--playground"
  },
  {
    name: "alert-core",
    group: "Core",
    summary: "Framework-independent, persistent inline alert regions.",
    code: 'import { createAlertStore } from "@buildkitgg/alert-core"\n\nconst alerts = createAlertStore<{ message: string }>()\nconst notice = alerts.add({ body: { message: "Sync paused" } }, "account")\nnotice.update({ body: { message: "Sync complete" }, intent: "success" })\nnotice.dismiss()',
    api: [
      "add / info / success / warning / error: return a region-bound handle.",
      "handle.update / handle.dismiss / handle.isActive: control that exact alert instance.",
      "getSnapshot / subscribe: stable snapshots and region-scoped notifications.",
      "dismissAll(region): remove alerts and invoke callbacks; flush(): clear all regions silently.",
      "dispose(): clear silently, notify subscribers, and reject future additions."
    ],
    notes:
      "Alerts are persistent. Use the native toast manager for timed feedback. Reusing an ID replaces in place without invoking dismissal; old handles become inactive. Mount once per region. Payload objects remain caller-owned; replace them through updates instead of mutating them.",
    example: "core-alert-core--typed-payload"
  },
  {
    name: "react-alerts",
    group: "React",
    summary: "Show persistent inline alerts in React. Update or dismiss them from outside your components.",
    code: 'import { createAlertManager, AlertRegion } from "@buildkitgg/react-alerts"\n\nexport const alerts = createAlertManager({ adapter: { Alert: YourAlert } })\n<AlertRegion manager={alerts} />\n\nalerts.warning({ id: "billing", title: "Update your payment method" })',
    api: [
      "add / info / success / warning / error: return a region-bound handle.",
      "handle.update / handle.dismiss / handle.isActive: control that exact alert instance.",
      "getSnapshot / subscribe: stable snapshots and region-scoped notifications.",
      "dismissAll(region): remove alerts and invoke callbacks; flush(): clear all regions silently.",
      "dispose(): clear silently, notify subscribers, and reject future additions."
    ],
    notes:
      "Alerts are persistent. Use the native toast manager for timed feedback. Reusing an ID replaces in place without invoking dismissal; old handles become inactive. Mount once per region. ReactNode content and optional adapters are React-specific; the store has no browser effects.",
    example: "react-react-alerts--custom-renderer"
  },
  {
    name: "shadcn-react-hook-form",
    group: "shadcn",
    summary: "shadcn form fields for React Hook Form, with labels, errors, and focus handled.",
    code: 'import { ComboboxField } from "@buildkitgg/shadcn-react-hook-form"\n\n<ComboboxField\n  form={form}\n  name="city"\n  label="City"\n  required="Choose a city"\n  items={cities}\n/>',
    api: [
      "form and name: what useForm returned, and a field in it that holds the control’s kind of value.",
      "label, hint, and required: give required a message to show when the field is empty.",
      "rules, defaultValue, and shouldUnregister: as on React Hook Form’s Controller.",
      "disabled: locks the field but keeps its value in the submitted data.",
      "fieldProps: anything else for shadcn’s Field, plus orientation and controlPosition.",
      "Other props are the shadcn control’s own. onChange runs with the new value."
    ],
    notes:
      "There’s a field for each shadcn form control, named after it: CheckboxField, ComboboxField, DatePickerField, InputField, InputOTPField, NativeSelectField, RadioGroupField, SelectField, SliderField, SwitchField, TextareaField, and ToggleGroupField. React Hook Form is a peer dependency. The fields use your app’s generated @buildkitgg/shadcn. ToggleGroupField needs the Base UI base.",
    example: "shadcn-shadcn-react-hook-form--playground"
  },
  {
    name: "shadcn-tanstack-form",
    group: "shadcn",
    summary: "shadcn form fields for TanStack Form, with labels, errors, and focus handled.",
    code: 'import { ComboboxField } from "@buildkitgg/shadcn-tanstack-form"\n\n<ComboboxField\n  form={form}\n  name="city"\n  label="City"\n  required="Choose a city"\n  items={cities}\n/>',
    api: [
      "form and name: what useForm returned, and a field in it that holds the control’s kind of value.",
      "label, hint, and required: give required a message to show when the field is empty.",
      "validators, listeners, asyncDebounceMs, and defaultValue: as on TanStack Form’s form.Field.",
      "disabled: locks the field but keeps its value in the submitted data.",
      "fieldProps: anything else for shadcn’s Field, plus orientation and controlPosition.",
      "Other props are the shadcn control’s own. onChange runs with the new value."
    ],
    notes:
      "The fields are the same as in shadcn-react-hook-form. They also do what TanStack Form leaves to you: focus the first invalid field after a failed submit, and clear an error as soon as the field is corrected. TanStack Form is a peer dependency. The fields use your app’s generated @buildkitgg/shadcn.",
    example: "shadcn-shadcn-tanstack-form--playground"
  },
  {
    name: "shadcn-form-controls",
    group: "shadcn",
    summary: "shadcn’s form controls, each with a plain value and onChange, and the field around them.",
    code: 'import { ControlledInput, FormField } from "@buildkitgg/shadcn-form-controls"\n\n// Inside React Hook Form\'s Controller:\n<FormField label="Email" required error={fieldState.error?.message}>\n  {(control) => <ControlledInput {...field} {...control} />}\n</FormField>',
    api: [
      "FormField: shadcn’s Field with its label, required mark, hint, and error linked to the control.",
      "ControlledCombobox: a searchable list from items, with named buttons. Set multiple for chips.",
      "ControlledSelect and ControlledDatePicker: show an error once someone has had a chance to choose, not on opening.",
      "ControlledInputOTP: draws its slots, which turn red with the field.",
      "ControlledRadioGroup and ControlledToggleGroup: take focus after a failed submit, and blur as one control.",
      "ControlledSlider: one number, with its label, hint, and error announced.",
      "ControlledCheckbox, ControlledInput, ControlledNativeSelect, ControlledSwitch, and ControlledTextarea: the value itself, not an event.",
      "ControlledField: any of these in a FormField, for building fields for another form library."
    ],
    notes:
      "For React Hook Form or TanStack Form, start with shadcn-react-hook-form or shadcn-tanstack-form, which build on these. There’s no form library dependency. The controls use your app’s generated @buildkitgg/shadcn. ControlledToggleGroup needs the Base UI base. On Radix, use shadcn’s own ToggleGroup.",
    example: "shadcn-shadcn-form-controls--playground"
  },
  {
    name: "shadcn-alerts-manager",
    group: "shadcn",
    summary:
      "Show persistent inline alerts with shadcn components. Update or dismiss them from outside your components.",
    code: 'import { createAlertManager, AlertRegion } from "@buildkitgg/shadcn-alerts-manager"\n\nexport const alerts = createAlertManager()\n<AlertRegion manager={alerts} />\n\nalerts.warning({ id: "billing", title: "Update your payment method" })',
    api: [
      "add / info / success / warning / error: return a region-bound handle.",
      "handle.update / handle.dismiss / handle.isActive: control that exact alert instance.",
      "getSnapshot / subscribe: stable snapshots and region-scoped notifications.",
      "dismissAll(region): remove alerts and invoke callbacks; flush(): clear all regions silently.",
      "dispose(): clear silently, notify subscribers, and reject future additions."
    ],
    notes:
      "Alerts are persistent. Use the native toast manager for timed feedback. Reusing an ID replaces in place without invoking dismissal; old handles become inactive. Mount once per region. Import styles.css once for the default kit. For registry components, pass adapter: alertComponents({ Alert, AlertTitle, AlertDescription, Button }); no Base UI/Radix switch is needed.",
    example: "shadcn-shadcn-alerts-manager--dismissal"
  },
  {
    name: "fluentui-alerts-manager",
    group: "Fluent UI",
    summary:
      "Show persistent inline alerts with Fluent UI components. Update or dismiss them from outside your components.",
    code: 'import { createAlertManager, AlertRegion } from "@buildkitgg/fluentui-alerts-manager"\n\nexport const alerts = createAlertManager()\n<AlertRegion manager={alerts} />\n\nalerts.warning({ id: "billing", title: "Update your payment method" })',
    api: [
      "add / info / success / warning / error: return a region-bound handle.",
      "handle.update / handle.dismiss / handle.isActive: control that exact alert instance.",
      "getSnapshot / subscribe: stable snapshots and region-scoped notifications.",
      "dismissAll(region): remove alerts and invoke callbacks; flush(): clear all regions silently.",
      "dispose(): clear silently, notify subscribers, and reject future additions."
    ],
    notes:
      "Alerts are persistent. Use the native toast manager for timed feedback. Reusing an ID replaces in place without invoking dismissal; old handles become inactive. Mount once per region. Supply FluentProvider and the React/Fluent peer dependencies.",
    example: "fluent-ui-fluentui-alerts-manager--dismissal"
  },
  {
    name: "router-core",
    group: "Core",
    summary: "Framework-independent tab selection and panel navigation policies.",
    code: 'const tabs = createRouteTabs({ tabs: [{ id: "people", route: peopleRoute }] })\ntabs.activeTab\nawait tabs.select("people")\n\nconst panel = createRoutePanel({ route: personRoute, closeTo: peopleRoute })\nawait panel.close()',
    api: [
      "createRouteTabs({ tabs, defaultTab? }): infer tab IDs; first match wins.",
      "createRoutePanel({ route, closeTo, exclude? }): derive isOpen; open, close, setOpen.",
      "RouteTarget: href, isActive(), navigate()."
    ],
    notes:
      "Core has no React or router dependency. Route targets delegate matching and navigation. defaultTab is a display fallback, not a redirect. closeTo makes direct-link dismissal safe.",
    example: "routing-react-router--route-tabs"
  },
  {
    name: "react-routing",
    group: "React",
    summary: "Provider-free React bindings for route tabs and panels.",
    code: 'const tabs = useRouteTabs(adapter, {\n  tabs: [{ id: "people", route: peopleRoute }]\n})\nconst panel = useRoutePanel(adapter, { route: personRoute, closeTo: peopleRoute })\n// Bind tabs.activeTab / tabs.select to your tabs.\n// Bind panel.isOpen / panel.setOpen to your drawer.',
    api: [
      "useRouteTabs(adapter, options): subscribe and derive activeTab/select.",
      "useRoutePanel(adapter, options): subscribe and derive isOpen/open/close/setOpen.",
      "RouterAdapter: subscribe, getSnapshot, getServerSnapshot."
    ],
    notes:
      "Uses useSyncExternalStore and cleans up subscriptions. No local copy of URL state. Applications provide their own tabs and panel components. Create adapters per router and per SSR request.",
    example: "routing-react-router--route-tabs"
  },
  {
    name: "react-router",
    group: "React",
    summary: "Route tabs and panels for React Router data routers.",
    code: 'import { createRouterAdapter, useRoutePanel } from "@buildkitgg/react-router"\n\nconst adapter = createRouterAdapter(router)\nconst person = adapter.route({ to: "/people/42", match: "/people/:id" })\nconst people = adapter.route({ to: "/people", preserveSearch: true })\n\nfunction PersonPanel() {\n  const panel = useRoutePanel(adapter, { route: person, closeTo: people })\n  return <YourPanel open={panel.isOpen} onOpenChange={panel.setOpen} />\n}',
    api: [
      "createRouterAdapter(router): connect a data router without another provider.",
      "adapter.route({ to, match?, navigate?, preserveSearch? }): create a route target.",
      "useRouteTabs / useRoutePanel: shared React behavior."
    ],
    notes:
      "Use createBrowserRouter or createMemoryRouter. Rooted destinations and concrete params are required for navigation. Native matchPath handles route patterns. Query preservation is opt-in. Use native Link for normal link behavior.",
    example: "routing-react-router--route-tabs"
  },
  {
    name: "tanstack-router",
    group: "React",
    summary: "Typed route tabs and panels for TanStack Router.",
    code: 'import { createRouterAdapter, useRoutePanel } from "@buildkitgg/tanstack-router"\n\nconst adapter = createRouterAdapter(router)\nconst person = adapter.route({\n  to: "/people/$id", params: { id: "42" }, search: true\n})\nconst people = adapter.route({ to: "/people", search: true })\n\nfunction PersonPanel() {\n  const panel = useRoutePanel(adapter, { route: person, closeTo: people })\n  return <YourPanel open={panel.isOpen} onOpenChange={panel.setOpen} />\n}',
    api: [
      "createRouterAdapter(router): infer the supplied route tree.",
      "adapter.route(navigation, match?): validate destinations and required params.",
      "useRouteTabs / useRoutePanel: shared React behavior."
    ],
    notes:
      "Native navigation options preserve search, hashes, replace behavior and typed params. Use fuzzy: true in match options for parent tabs. Native Link owns link behavior. State follows completed navigation.",
    example: "routing-tanstack-router--route-tabs"
  }
] as const

/** Shared navigation for package directories and the public site. */
export function packageOverviewId(entry: { name: string; group: string }) {
  const routing = new Map([
    ["router-core", "routing-core"],
    ["react-routing", "routing-react-bindings"],
    ["react-router", "routing-react-router"],
    ["tanstack-router", "routing-tanstack-router"]
  ])

  return `${routing.get(entry.name) ?? `${entry.group.toLowerCase().replaceAll(" ", "-")}-${entry.name}`}--overview`
}
