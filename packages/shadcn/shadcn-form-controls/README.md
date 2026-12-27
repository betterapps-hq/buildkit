# @buildkitgg/shadcn-form-controls

A form field for shadcn that links a control to its label, hint, and error, plus the shadcn controls that need changes
to work in a form. Both work with React Hook Form and TanStack Form. shadcn's other controls work inside `FormField` as
they are.

## Setup

The package uses your app's own shadcn components. Set up [`@buildkitgg/shadcn-sync`](../shadcn-sync/README.md) in the
app first, so it has a generated `@buildkitgg/shadcn`, then add the controls:

```sh
pnpm add @buildkitgg/shadcn-form-controls
```

React 19.2 or later is a peer dependency. The package doesn't depend on a form library.

## FormField

`FormField` is shadcn's `Field` with its label, required mark, hint, and error in place. Spread `control` onto the
element that takes focus:

```tsx
<FormField label="Email" required hint="We'll send your receipt here" error={fieldState.error?.message}>
  {(control) => <Input {...field} {...control} />}
</FormField>
```

`control` holds the `id` and ARIA attributes that let a screen reader announce the control's name, whether it's
required, its hint, and its error.

| Prop              | What it does                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| `label`           | Names the control                                                                                   |
| `required`        | Marks the label and tells screen readers. The form still does the validating                        |
| `hint`            | Help that stays below the control                                                                   |
| `error`           | The form's error for the field. While it's set, the field turns red                                 |
| `orientation`     | `"vertical"` by default. `"horizontal"` puts the control beside its label, for a checkbox or switch |
| `controlPosition` | The control's side in a horizontal field: `"end"` by default, or `"start"`                          |

Other props go to `Field`. Set `data-disabled` along with the control's own `disabled` to dim the label.

## Controls

| Control                 | Value                                        | What it adds to shadcn's                                                                                                                        |
| ----------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `ControlledCombobox`    | An item's `value`, or a list with `multiple` | Its arrow and remove buttons have names for screen readers                                                                                      |
| `ControlledDatePicker`  | A `Date`                                     | It's shadcn's date picker recipe as one control. The arrow keys move between days, and its error waits until someone has had a chance to choose |
| `ControlledInputOTP`    | The code, as a string                        | It draws the slots, and they turn red with the field                                                                                            |
| `ControlledRadioGroup`  | An item's `value`                            | A form can focus it after a failed submit. `onBlur` runs when focus leaves the group, not between its items                                     |
| `ControlledSelect`      | An item's `value`                            | It builds the list, and its error waits until someone has had a chance to choose                                                                |
| `ControlledSlider`      | A number                                     | A form can focus it, and its label, hint, and error are announced. It has one thumb                                                             |
| `ControlledToggleGroup` | An item's `value`, or a list with `multiple` | The same as `ControlledRadioGroup`                                                                                                              |

Each takes `value` and `onChange`, where `onChange` receives the value itself. An empty value is `null`, an empty list
with `multiple`, or an empty string for a code. A slider can't be empty, so it shows `min` until the form has a number.
Everything else is as on the shadcn control, including `ref`, `name`, `onBlur`, and `disabled`.

These take props of their own:

- **`ControlledCombobox` and `ControlledSelect`:** `items`, a list with a `value` and `label` each, and optionally
  `disabled`. To let people empty a select, add an item with a `null` value, such as
  `{ value: null, label: "No role" }`. To let them choose several items, use a combobox with `multiple`.
- **`ControlledDatePicker`:** `formatDate` to write the date your way, `icon` for a calendar from your icon library, and
  `calendarProps` for shadcn's `Calendar`, such as `{ disabled: { before: new Date() } }`.
- **`ControlledInputOTP`:** `maxLength`, and `groupSize` to split the slots with a separator.
- **`ControlledRadioGroup` and `ControlledToggleGroup`:** shadcn's `RadioGroupItem` and `ToggleGroupItem` as children.
  They turn red with the field.

`ControlledCombobox` has English text for screen readers and an empty list. Set `triggerLabel`, `getRemoveLabel`, and
`emptyMessage` to translate it. `ControlledDatePicker` says "Choose a date" until you set `placeholder`.

## React Hook Form

Spread `Controller`'s `field` onto the control, then `control`:

```tsx
import { ControlledCombobox, FormField } from "@buildkitgg/shadcn-form-controls"
import { Button } from "@buildkitgg/shadcn/button"
import { Controller, useForm } from "react-hook-form"

const cities = [
  { value: "lisbon", label: "Lisbon" },
  { value: "london", label: "London" }
]

type Office = { city: string | null }

export function OfficeForm({ onSave }: { onSave: (office: Office) => void }) {
  const form = useForm<Office>({ defaultValues: { city: null }, mode: "onTouched" })

  return (
    <form onSubmit={form.handleSubmit((office) => onSave(office))}>
      <Controller
        name="city"
        control={form.control}
        rules={{ required: "Choose a city" }}
        render={({ field, fieldState }) => (
          <FormField label="City" required error={fieldState.error?.message}>
            {(control) => <ControlledCombobox {...field} {...control} items={cities} />}
          </FormField>
        )}
      />
      <Button type="submit">Save</Button>
    </form>
  )
}
```

`mode: "onTouched"` shows an error when focus leaves a field, then clears it as soon as it's corrected.

## TanStack Form

```tsx
import { ControlledCombobox, FormField } from "@buildkitgg/shadcn-form-controls"
import { Button } from "@buildkitgg/shadcn/button"
import { useForm } from "@tanstack/react-form"

const cities = [
  { value: "lisbon", label: "Lisbon" },
  { value: "london", label: "London" }
]

type Office = { city: string | null }

const newOffice: Office = { city: null }

export function OfficeForm({ onSave }: { onSave: (office: Office) => void }) {
  const form = useForm({
    defaultValues: newOffice,
    listeners: {
      // Clears an error while the field is corrected, rather than when focus next leaves it.
      onChange: ({ fieldApi }) => {
        if (fieldApi.getMeta().errorMap.onBlur !== undefined) {
          void fieldApi.validate("blur")
        }
      }
    },
    onSubmit: ({ value }) => onSave(value),
    onSubmitInvalid: ({ formApi }) => {
      const form = document.getElementById(formApi.formId)
      form?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus()
    }
  })

  return (
    <form
      id={form.formId}
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <form.Field name="city" validators={{ onBlur: ({ value }) => (value ? undefined : "Choose a city") }}>
        {(field) => (
          <FormField label="City" required error={field.state.meta.errors[0]}>
            {(control) => (
              <ControlledCombobox
                {...control}
                name={field.name}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                items={cities}
              />
            )}
          </FormField>
        )}
      </form.Field>
      <Button type="submit">Save</Button>
    </form>
  )
}
```

## Using shadcn's other controls

Spread `control` onto `Input`, `Textarea`, `NativeSelect`, `Checkbox`, or `Switch`. For a checkbox or switch, set
`orientation="horizontal"` on `FormField`, and pass the form's value as `checked`:

```tsx
<FormField label="Accept the terms" orientation="horizontal" controlPosition="start" error={fieldState.error?.message}>
  {(control) => (
    <Checkbox
      {...control}
      ref={field.ref}
      checked={field.value}
      onCheckedChange={field.onChange}
      onBlur={field.onBlur}
    />
  )}
</FormField>
```

## Behavior

- Toggle groups, sliders, and date pickers have no required state for screen readers, so only the label's mark shows it.
- `ControlledSelect` and `ControlledDatePicker` run `onBlur` when their list or calendar closes, not when it opens.
- Choosing the chosen date again empties an optional date picker. In a required one, the date stays.
- `ControlledCombobox` drops text that doesn't match its value when focus leaves. With `multiple`, it keeps a chip for a
  value that isn't in `items`.
- Everything works on shadcn's Base UI base. On Radix, use shadcn's own `ToggleGroup` in place of
  `ControlledToggleGroup`, which doesn't support it. The React Aria base isn't supported, because its components take
  different props.
