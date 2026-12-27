# @buildkitgg/fluentui-react-hook-form

Fluent UI v9's form controls as fields for React Hook Form. Each one shows its label, hint, and error, takes focus after
a failed submit, and accepts only the names in your form that hold its kind of value.

```sh
pnpm add @buildkitgg/fluentui-react-hook-form react-hook-form @fluentui/react-components @fluentui/react-datepicker-compat @fluentui/react-timepicker-compat
```

React 19.2 or later, React Hook Form, and the Fluent UI packages are peer dependencies.

## Usage

Render fields inside your `FluentProvider`, and give each one the form from `useForm`:

```tsx
import { DropdownField, InputField } from "@buildkitgg/fluentui-react-hook-form"
import { Button } from "@fluentui/react-components"
import { useForm } from "react-hook-form"

type Member = { name: string; role: string | null }

const roles = [
  { value: "editor", text: "Editor" },
  { value: "viewer", text: "Viewer" }
]

export function MemberForm({ onSave }: { onSave: (member: Member) => void }) {
  const form = useForm<Member>({ defaultValues: { name: "", role: null }, mode: "onTouched" })

  return (
    <form noValidate onSubmit={form.handleSubmit((member) => onSave(member))}>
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

| Prop                               | What it does                                                                                             |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `form`, `name`                     | The form, and the field in it to edit                                                                    |
| `label`, `hint`                    | As on Fluent's `Field`                                                                                   |
| `required`                         | Marks the field. Give it a message, such as `"Choose a role"`, to also show that when the field is empty |
| `rules`                            | React Hook Form's rules, apart from `required`. Resolvers, such as Zod's, need no extra setup            |
| `defaultValue`, `shouldUnregister` | As on React Hook Form's `Controller`                                                                     |
| `disabled`                         | Locks the field but keeps its value in the submitted data                                                |
| `fieldProps`                       | Anything else for Fluent's `Field`, such as `orientation`. The form's error replaces its message         |

Everything else goes to the Fluent control. `onChange` gets the new value, once the form has it. `onBlur` and `ref` work
as usual.

## Behavior

- An empty value is `null`, `undefined`, an empty string, or an empty list. A checkbox or switch counts as empty while
  it's off. Zero is a value.
- Use `required` without a message when a schema or your own rule checks the field. It then only marks the field.
- `mode: "onTouched"` shows an error when focus leaves a field. In any mode, an error that shows before the first submit
  clears as soon as the field is corrected. After that, your form's `reValidateMode` decides.
- `form.setError` shows a server's error on the field until it's edited.
- `useForm({ disabled: true })` locks every field, and React Hook Form then leaves their values out of the submitted
  data.
- `ComboboxField` drops text that isn't an option when focus leaves, and `SpinButtonField` saves a typed number then.

The controls come from
[`fluentui-form-controls`](https://github.com/betterapps-hq/buildkit/blob/main/packages/fluentui/fluentui-form-controls/README.md),
which describes each one. See [forms](https://github.com/betterapps-hq/buildkit/blob/main/docs/forms.md) for how the
form packages fit together.
