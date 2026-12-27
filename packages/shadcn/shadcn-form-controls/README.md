# @buildkitgg/shadcn-form-controls

shadcn's form controls, each with a plain `value` and `onChange`, and a form field that links a control to its label,
hint, and error. They repair what stops some controls from working in a form, and they don't depend on a form library.

For React Hook Form or TanStack Form, start with
[`shadcn-react-hook-form`](https://github.com/betterapps-hq/buildkit/blob/main/packages/shadcn/shadcn-react-hook-form/README.md)
or
[`shadcn-tanstack-form`](https://github.com/betterapps-hq/buildkit/blob/main/packages/shadcn/shadcn-tanstack-form/README.md).
Their fields hold these controls and connect them for you. Use this package to connect one yourself, or with another
form library.

## Setup

The package uses your app's own shadcn components. Set up [`@buildkitgg/shadcn-sync`](../shadcn-sync/README.md) in the
app first, so it has a generated `@buildkitgg/shadcn`, then add the controls:

```sh
pnpm add @buildkitgg/shadcn-form-controls
```

React 19.2 or later is a peer dependency.

## FormField

`FormField` is shadcn's `Field` with its label, required mark, hint, and error in place. Spread `control` onto the
element that takes focus:

```tsx
<FormField label="Email" required hint="We'll send your receipt here" error={fieldState.error?.message}>
  {(control) => <ControlledInput {...field} {...control} />}
</FormField>
```

`control` holds the `id` and ARIA attributes that let a screen reader announce the control's name, whether it's
required, its hint, and its error.

| Prop              | What it does                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------------- |
| `label`           | Names the control                                                                                               |
| `required`        | Marks the label and tells screen readers. The form still does the validating                                    |
| `hint`            | Help that stays below the control                                                                               |
| `error`           | The form's error for the field. While it's set, the field turns red. For an error with no text, set `isInvalid` |
| `orientation`     | `"vertical"` by default. `"horizontal"` puts the control beside its label, for a checkbox or switch             |
| `controlPosition` | The control's side in a horizontal field: `"end"` by default, or `"start"`                                      |

Other props go to `Field`. Set `data-disabled` along with the control's own `disabled` to dim the label.

## Controls

| Control                                  | Value                                        | What it adds to shadcn's                                                                                                                        |
| ---------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `ControlledCheckbox`, `ControlledSwitch` | `boolean`                                    | `value` and `onChange`, in place of `checked` and `onCheckedChange`                                                                             |
| `ControlledCombobox`                     | An item's `value`, or a list with `multiple` | Its arrow and remove buttons have names for screen readers                                                                                      |
| `ControlledDatePicker`                   | A `Date`                                     | It's shadcn's date picker recipe as one control. The arrow keys move between days, and its error waits until someone has had a chance to choose |
| `ControlledInput`, `ControlledTextarea`  | `string`                                     | The value itself, not an event                                                                                                                  |
| `ControlledInputOTP`                     | The code, as a string                        | It draws the slots, and they turn red with the field                                                                                            |
| `ControlledNativeSelect`                 | An item's `value`                            | It builds the list, with an empty first choice, so the browser doesn't show an item that the form doesn't hold                                  |
| `ControlledRadioGroup`                   | An item's `value`                            | A form can focus it after a failed submit. `onBlur` runs when focus leaves the group, not between its items                                     |
| `ControlledSelect`                       | An item's `value`                            | It builds the list, and its error waits until someone has had a chance to choose                                                                |
| `ControlledSlider`                       | A number                                     | A form can focus it, and its label, hint, and error are announced. It has one thumb                                                             |
| `ControlledToggleGroup`                  | An item's `value`, or a list with `multiple` | The same as `ControlledRadioGroup`                                                                                                              |

Each takes `value` and `onChange`, where `onChange` receives the value itself. `value` can be `null` or `undefined`
while nothing is chosen. An emptied combobox, date picker, select, or toggle group gives `null`, or an empty list with
`multiple`. Text, a code, and a native select give an empty string. A slider can't be empty, so it shows `min` until the
form has a number. Everything else is as on the shadcn control, including `ref`, `name`, `onBlur`, and `disabled`.

These take props of their own:

- **`ControlledCombobox` and `ControlledSelect`:** `items`, a list with a `value` and `label` each, and optionally
  `disabled`. To let people empty a select, add an item with a `null` value, such as
  `{ value: null, label: "No role" }`. To let them choose several items, use a combobox with `multiple`.
- **`ControlledDatePicker`:** `formatDate` to write the date your way, `icon` for a calendar from your icon library, and
  `calendarProps` for shadcn's `Calendar`, such as `{ disabled: { before: new Date() } }`.
- **`ControlledInputOTP`:** `maxLength`, and `groupSize` to split the slots with a separator.
- **`ControlledNativeSelect`:** `items`, as above, and `placeholder` to name its empty choice. To group the choices,
  pass shadcn's `NativeSelectOptGroup` and `NativeSelectOption` as children instead of `items`.
- **`ControlledRadioGroup` and `ControlledToggleGroup`:** `items`, where each `label` can be any React node. For your
  own layout, pass shadcn's `RadioGroupItem` or `ToggleGroupItem` as children instead. They turn red with the field.

`ControlledCombobox` has English text for screen readers and an empty list. Set `triggerLabel`, `getRemoveLabel`, and
`emptyMessage` to translate it. `ControlledDatePicker` says "Choose a date" until you set `placeholder`.

## Fields for another form library

`ControlledField` puts any of these controls in a `FormField`. It takes what your form library knows about the field as
`field`, and passes everything else to the control:

```tsx
import { ControlledCombobox, ControlledField } from "@buildkitgg/shadcn-form-controls"
import { useState } from "react"

const cities = [
  { value: "lisbon", label: "Lisbon" },
  { value: "london", label: "London" }
]

export function CityField() {
  const [city, setCity] = useState<string | null>(null)
  const [hasLeft, setHasLeft] = useState(false)

  return (
    <ControlledField
      control={ControlledCombobox}
      field={{
        name: "city",
        value: city,
        onChange: setCity,
        onBlur: () => setHasLeft(true),
        ref: null,
        disabled: false,
        isInvalid: hasLeft && !city,
        error: "Choose a city"
      }}
      label="City"
      required
      items={cities}
    />
  )
}
```

`ref` gets the element to focus after a failed submit. Pass `orientation`, `controlPosition`, and anything else for
`FormField` in `fieldProps`. `ControlledField` only marks a `required` field, so check for an empty value in your form
library.

## React Hook Form

To connect a control by hand, spread `Controller`'s `field` onto it, then `control`:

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

## Checkboxes and switches

Set `orientation="horizontal"` on `FormField` to put the control beside its label:

```tsx
<FormField label="Accept the terms" orientation="horizontal" controlPosition="start" error={fieldState.error?.message}>
  {(control) => <ControlledCheckbox {...field} {...control} />}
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

See [forms](https://github.com/betterapps-hq/buildkit/blob/main/docs/forms.md) for how the form packages fit together.
