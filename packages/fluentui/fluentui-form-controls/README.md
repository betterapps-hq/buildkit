# @buildkitgg/fluentui-form-controls

Fluent UI v9's form controls, each with a plain `value` and `onChange`. They repair what stops some of them from working
in a form, and they don't depend on a form library.

For React Hook Form or TanStack Form, start with
[`fluentui-react-hook-form`](https://github.com/betterapps-hq/buildkit/blob/main/packages/fluentui/fluentui-react-hook-form/README.md)
or
[`fluentui-tanstack-form`](https://github.com/betterapps-hq/buildkit/blob/main/packages/fluentui/fluentui-tanstack-form/README.md).
Their fields hold these controls and connect them for you. Use this package to connect one yourself, or with another
form library.

```sh
pnpm add @buildkitgg/fluentui-form-controls @fluentui/react-components @fluentui/react-datepicker-compat @fluentui/react-timepicker-compat
```

React 19.2 or later and the Fluent UI packages are peer dependencies.

## Controls

| Control                                  | Value                         | What it adds to Fluent's                                                                                                                            |
| ---------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ControlledCheckbox`, `ControlledSwitch` | `boolean`                     | The value itself, not an event                                                                                                                      |
| `ControlledCombobox`                     | An option's `value`           | Its text follows the value, so it's right after a form resets. Typing filters `options`, and clearing the text clears the value                     |
| `ControlledDatePicker`                   | A `Date`                      | Its error waits until someone has had a chance to choose. `onBlur` runs when the calendar closes, not when it opens, and after a typed date is read |
| `ControlledDropdown`                     | An option's `value`           | Its text follows the value, from `options`                                                                                                          |
| `ControlledInput`, `ControlledTextarea`  | `string`                      | The value itself, not an event                                                                                                                      |
| `ControlledRadioGroup`                   | A radio button's `value`      | A form can focus it after a failed submit. `onBlur` runs when focus leaves the group, not between its radio buttons                                 |
| `ControlledRating`                       | `number`                      | Its label, hint, and error come from `Field`, it can be `disabled`, and a form can focus it                                                         |
| `ControlledSlider`                       | `number`                      | The value itself. It rests at `min` while there's no value                                                                                          |
| `ControlledSpinButton`                   | `number`                      | A typed number is saved before `onBlur` runs, so a form checks the new value                                                                        |
| `ControlledTagPicker`                    | `string[]`                    | Tags come from `options`, and typing filters the ones left. `onBlur` runs when focus leaves the picker, not between its tags                        |
| `ControlledTimePicker`                   | A `Date` with the chosen time | It shows the time it starts with, and clearing the text clears the value                                                                            |

Each takes `value` and `onChange`, where `onChange` receives the value itself. `value` can be `null` or `undefined`
while nothing is chosen. A combobox, date picker, dropdown, spin button, or time picker gives `null` once it's cleared.
Everything else is as on the Fluent control, including `ref`, `name`, `onBlur`, and `disabled`. Put each one inside
Fluent's `Field` for its label, required mark, hint, and error. `ControlledCheckbox` and `ControlledSwitch` also have a
`label` of their own, beside the control.

`ControlledCombobox`, `ControlledDropdown`, and `ControlledTagPicker` take `options`, a list with a `value` and `text`
each. `ControlledRadioGroup` takes `options` with a `value` and `label`, or Fluent's `Radio` as children. All but the
tag picker's can be `disabled`.

## Fields for another form library

`ControlledField` puts any of these controls in Fluent's `Field`. It takes what your form library knows about the field
as `field`, and passes everything else to the control:

```tsx
import { ControlledCombobox, ControlledField } from "@buildkitgg/fluentui-form-controls"
import { useState } from "react"

const cities = [
  { value: "berlin", text: "Berlin" },
  { value: "lisbon", text: "Lisbon" }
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
      options={cities}
    />
  )
}
```

`ref` gets the element to focus after a failed submit. Set `isLabelBeside` for `ControlledCheckbox` and
`ControlledSwitch`, which show the label themselves. `ControlledField` only marks a `required` field, so check for an
empty value in your form library.

## React Hook Form

To connect a control by hand, spread `Controller`'s `field` onto it:

```tsx
import { ControlledTimePicker } from "@buildkitgg/fluentui-form-controls"
import { Button, Field } from "@fluentui/react-components"
import { Controller, useForm } from "react-hook-form"

type Shift = { startsAt: Date | null }

export function ShiftForm({ onSave }: { onSave: (shift: Shift) => void }) {
  const form = useForm<Shift>({ defaultValues: { startsAt: null }, mode: "onTouched" })

  return (
    <form noValidate onSubmit={form.handleSubmit((shift) => onSave(shift))}>
      <Controller
        name="startsAt"
        control={form.control}
        rules={{ required: "Choose a start time" }}
        render={({ field, fieldState }) => (
          <Field label="Start time" required validationMessage={fieldState.error?.message}>
            <ControlledTimePicker {...field} />
          </Field>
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
import { ControlledTimePicker } from "@buildkitgg/fluentui-form-controls"
import { Button, Field } from "@fluentui/react-components"
import { useForm } from "@tanstack/react-form"

type Shift = { startsAt: Date | null }

const newShift: Shift = { startsAt: null }

export function ShiftForm({ onSave }: { onSave: (shift: Shift) => void }) {
  const form = useForm({
    defaultValues: newShift,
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
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <form.Field name="startsAt" validators={{ onBlur: ({ value }) => (value ? undefined : "Choose a start time") }}>
        {(field) => (
          <Field label="Start time" required validationMessage={field.state.meta.errors[0]}>
            <ControlledTimePicker
              name={field.name}
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            />
          </Field>
        )}
      </form.Field>
      <Button type="submit">Save</Button>
    </form>
  )
}
```

## Behavior

- `ControlledCombobox` drops text that isn't an option when focus leaves.
- `ControlledCombobox` and `ControlledTagPicker` keep their list closed while no option matches what's typed.
- Both text controls drop what's being typed when the form sets a different value, so a reset shows straight away.
- With `freeform`, `ControlledTimePicker` keeps text that isn't a time so it can be corrected, and its value is `null`.
  `onTimeChange` tells you why Fluent refused it. Resetting to `null` doesn't change that value, so the text stays.
- Fluent's time picker is a separate package. If its list opens without your theme, your lockfile holds two versions of
  Fluent's shared packages. Update the Fluent packages together to fix it.

See [forms](https://github.com/betterapps-hq/buildkit/blob/main/docs/forms.md) for how the form packages fit together.
