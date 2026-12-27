# Forms

The form library owns the values, validation, resets, and submission. The field owns the label, required mark, hint, and
messages. Buildkit connects the two, and fixes the controls that don't work in a form as they are.

| UI library | React Hook Form                                                                       | TanStack Form                                                                     | Controls on their own                                                             |
| ---------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Fluent UI  | [`fluentui-react-hook-form`](../packages/fluentui/fluentui-react-hook-form/README.md) | [`fluentui-tanstack-form`](../packages/fluentui/fluentui-tanstack-form/README.md) | [`fluentui-form-controls`](../packages/fluentui/fluentui-form-controls/README.md) |
| shadcn     | `Controller`, by hand                                                                 | `form.Field`, by hand                                                             | [`shadcn-form-controls`](../packages/shadcn/shadcn-form-controls/README.md)       |

Everything a UI library's form packages share lives in its `-form-controls` package, which doesn't depend on a form
library. The packages above it hold only what differs: the `form` prop, the names each field accepts, and validation.

## Fluent UI

Use a field from the package for your form library. It's named after the Fluent control it holds:

```tsx
<ComboboxField form={form} name="city" label="City" required="Choose a city" options={cities} />
```

- `required` with a message marks the field and shows the message when it's empty. `required` alone only marks it, for a
  form that a schema checks.
- Put `noValidate` on the `form` element, so the browser doesn't show its own messages over the fields' errors.
- Pass a message of the app's own through `fieldProps`, with `validationMessage` and `validationState`. The form's error
  replaces it.

For a control without a field, use `Controller` or `form.Field` around Fluent's `Field`, and pass the error as
`validationMessage`. `Field` then marks the control invalid and describes it with the message.

## shadcn

Connect a control with `Controller` or `form.Field`, and use `FormField` around every one. shadcn's own `Field` doesn't
link a control to its label, hint, and error, so screen readers can't announce them. Spread `control` onto the element
that takes focus:

```tsx
<FormField label="Email" required error={fieldState.error?.message}>
  {(control) => <Input {...field} {...control} />}
</FormField>
```

## What each form library leaves to you

The Fluent UI fields handle these for you. When you connect a control by hand, add them yourself:

| Behavior                                            | React Hook Form                                | TanStack Form                                                     |
| --------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| Clear an error while the field is corrected         | `mode: "onTouched"`                            | A form `onChange` listener that validates again                   |
| Focus the first invalid field after a failed submit | Built in, through `field.ref`                  | An `onSubmitInvalid` handler that looks inside the submitted form |
| Lock a field but keep its value                     | `disabled` on the control, not on `Controller` | `disabled` on the control                                         |

## Adding a control

Add a control to the UI library's `-form-controls` package, with the shared `value` and `onChange` props. A Fluent
control then needs one line in each form library's `fields.ts`. For shadcn, add one only when the UI library's own can't
do something a form needs, or only can if each app copies the same wiring.

Check it with the scenarios in `apps/behavior-storybook/src/forms/checkField.ts`. They cover saving, validating, server
errors, resetting, and disabling, along with labels, messages, and focus.

Each field has a story per form library that runs those scenarios in Chromium with accessibility checks. Run them from
`apps/behavior-storybook`:

```sh
pnpm exec vp test run src/forms
```

They're slower than unit tests, so they aren't part of `pnpm verify` or the Git hooks. The first run needs Playwright's
Chromium, from `pnpm exec playwright install chromium`.
