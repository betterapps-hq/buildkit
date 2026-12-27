# @buildkitgg/fluentui-tanstack-form

Fluent UI v9's form controls as fields for TanStack Form. Each one shows its label, hint, and error, takes focus after a
failed submit, and accepts only the names in your form that hold its kind of value.

```sh
pnpm add @buildkitgg/fluentui-tanstack-form @tanstack/react-form @fluentui/react-components @fluentui/react-datepicker-compat @fluentui/react-timepicker-compat
```

React 19.2 or later, TanStack Form, and the Fluent UI packages are peer dependencies.

## Usage

Render fields inside your `FluentProvider`, and give each one the form from `useForm`:

```tsx
import { DropdownField, InputField } from "@buildkitgg/fluentui-tanstack-form"
import { Button } from "@fluentui/react-components"
import { useForm } from "@tanstack/react-form"

type Member = { name: string; role: string | null }

const newMember: Member = { name: "", role: null }

const roles = [
  { value: "editor", text: "Editor" },
  { value: "viewer", text: "Viewer" }
]

export function MemberForm({ onSave }: { onSave: (member: Member) => void }) {
  const form = useForm({ defaultValues: newMember, onSubmit: ({ value }) => onSave(value) })

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <InputField form={form} name="name" label="Name" required="Enter a name" />
      <DropdownField form={form} name="role" label="Role" required="Choose a role" options={roles} />
      <Button type="submit">Save</Button>
    </form>
  )
}
```

`noValidate` stops the browser's own messages from appearing over the fields' errors.

## Fields

Each field is named after the Fluent control it holds:

| Field                                | Value                                                  |
| ------------------------------------ | ------------------------------------------------------ |
| `CheckboxField`, `SwitchField`       | `boolean`                                              |
| `ComboboxField`, `DropdownField`     | An option's `value`, or `null` while nothing is chosen |
| `DatePickerField`, `TimePickerField` | A `Date`, or `null` while empty                        |
| `InputField`, `TextareaField`        | `string`                                               |
| `RadioGroupField`                    | An option's `value`                                    |
| `RatingField`, `SliderField`         | `number`                                               |
| `SpinButtonField`                    | `number`, or `null` while empty                        |
| `TagPickerField`                     | `string[]`, each option's `value`                      |

`ComboboxField`, `DropdownField`, and `TagPickerField` take `options`, a list with a `value` and `text` each.
`RadioGroupField` takes `options` with a `value` and `label`, or Fluent's `Radio` as children.

## Props

| Prop                                                         | What it does                                                                                             |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `form`, `name`                                               | The form, and the field in it to edit                                                                    |
| `label`, `hint`                                              | As on Fluent's `Field`                                                                                   |
| `required`                                                   | Marks the field. Give it a message, such as `"Choose a role"`, to also show that when the field is empty |
| `validators`, `listeners`, `asyncDebounceMs`, `defaultValue` | As on TanStack Form's `form.Field`. Validators can be schemas                                            |
| `disabled`                                                   | Locks the field but keeps its value in the submitted data                                                |
| `fieldProps`                                                 | Anything else for Fluent's `Field`, such as `orientation`. The form's error replaces its message         |

Everything else goes to the Fluent control. `onChange` gets the new value, once the form has it. `onBlur` and `ref` work
as usual.

## Behavior

- An empty value is `null`, `undefined`, an empty string, or an empty list. A checkbox or switch counts as empty while
  it's off. Zero is a value.
- Use `required` without a message when a schema or your own rule checks the field. It then only marks the field.
- A `required` message is checked when focus leaves the field and on submit, before your own `onBlur` validator.
- An error from an `onBlur` validator clears as soon as the field is corrected, so you don't need a listener for it.
- After a failed submit, the first invalid field on the page takes focus, passing over disabled ones. You don't need
  `onSubmitInvalid` for it.
- An error returned for the field from the form's `onSubmitAsync` validator shows until the field is edited.
- `ComboboxField` drops text that isn't an option when focus leaves, and `SpinButtonField` saves a typed number then.

## A field that can be emptied

`ComboboxField`, `DatePickerField`, `DropdownField`, `SpinButtonField`, and `TimePickerField` give `null` once they're
cleared, so they only accept a name whose value can be `null`. Give `defaultValues` a type that says so, as `newMember`
does above.

## Passing a form to a component

`FormWithValues` is the type of any form with the values you name:

```tsx
import { InputField, type FormWithValues } from "@buildkitgg/fluentui-tanstack-form"

export function NameField({ form }: { form: FormWithValues<{ name: string }> }) {
  return <InputField form={form} name="name" label="Name" />
}
```

The controls come from
[`fluentui-form-controls`](https://github.com/betterapps-hq/buildkit/blob/main/packages/fluentui/fluentui-form-controls/README.md),
which describes each one. See [forms](https://github.com/betterapps-hq/buildkit/blob/main/docs/forms.md) for how the
form packages fit together.
