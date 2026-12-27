# Forms

Connect a UI library's controls to React Hook Form or TanStack Form directly, with the form library's own `Controller`
or `form.Field` around the UI library's field. There's no Buildkit layer in between: the form library owns the values,
validation, resets, and submission, and the field owns the label, required mark, hint, and messages.

Most controls work in a form as they are. Two packages hold the ones that don't, and each README shows a complete form
in both form libraries:

| UI library | Package                                                                           | Field                         | Controls                                                                                                                                                        |
| ---------- | --------------------------------------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| shadcn     | [`shadcn-form-controls`](../packages/shadcn/shadcn-form-controls/README.md)       | `FormField`, from the package | `ControlledCombobox`, `ControlledDatePicker`, `ControlledInputOTP`, `ControlledRadioGroup`, `ControlledSelect`, `ControlledSlider`, and `ControlledToggleGroup` |
| Fluent UI  | [`fluentui-form-controls`](../packages/fluentui/fluentui-form-controls/README.md) | `Field`, from Fluent          | `ControlledCombobox`, `ControlledRadioGroup`, `ControlledRating`, and `ControlledTimePicker`                                                                    |

## shadcn

Use `FormField` for every field. shadcn's own `Field` doesn't link a control to its label, hint, and error, so screen
readers can't announce them. Spread `control` onto the element that takes focus:

```tsx
<FormField label="Email" required error={fieldState.error?.message}>
  {(control) => <Input {...field} {...control} />}
</FormField>
```

## Fluent UI

For a control that isn't in the package, pass the value from Fluent's `data` argument:

```tsx
<Dropdown
  name={field.name}
  ref={field.ref}
  onBlur={field.onBlur}
  value={roles.find((role) => role.value === field.value)?.text ?? ""}
  selectedOptions={field.value ? [field.value] : []}
  onOptionSelect={(_, data) => field.onChange(data.optionValue ?? null)}
>
```

- Set `label`, `required`, and `hint` on `Field`, not on the control. `Field` marks the label and tells screen readers
  the control is required. `Checkbox` is the exception: it has its own `label` and `required`.
- Pass the form's error as `validationMessage`. `Field` then marks the control invalid and describes it with the
  message. For any other kind of message, also set `validationState`.

## What each form library leaves to you

| Behavior                                            | React Hook Form                                | TanStack Form                                                     |
| --------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| Clear an error while the field is corrected         | `mode: "onTouched"`                            | A form `onChange` listener that validates again                   |
| Focus the first invalid field after a failed submit | Built in, through `field.ref`                  | An `onSubmitInvalid` handler that looks inside the submitted form |
| Lock a field but keep its value                     | `disabled` on the control, not on `Controller` | `disabled` on the control                                         |

## Adding a control

Add one to a package when the UI library's own can't do something a form needs, or only can if each app copies the same
wiring. Check it by hand first, with the scenarios in `apps/behavior-storybook/src/forms/checkField.ts`. They cover
saving, validating, server errors, resetting, and disabling, along with labels, messages, and focus.

Each control also has a story per form library that runs those scenarios in Chromium with accessibility checks. Run them
from `apps/behavior-storybook`:

```sh
pnpm exec vp test run src/forms
```

They're slower than unit tests, so they aren't part of `pnpm verify` or the Git hooks. The first run needs Playwright's
Chromium, from `pnpm exec playwright install chromium`.
