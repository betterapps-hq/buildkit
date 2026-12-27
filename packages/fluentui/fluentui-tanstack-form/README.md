# @buildkitgg/fluentui-tanstack-form

Fluent UI v9 form fields for TanStack Form.

Each field is a Fluent control inside Fluent's `Field`, already connected to your form. You don't write `form.Field` for
it, and its label, required mark, hint, and error all show through `Field`. A failed save moves focus to the first
invalid field, and a field only accepts the names in your form that hold its kind of value.

Use these fields when TanStack Form owns your form's state, and the form should look and behave like the rest of your
Fluent app.

```tsx
<InputField form={form} name="name" label="Name" required="Enter your name" />
```

## Table of contents

- [Philosophy](#philosophy)
- [Getting started](#getting-started)
- [Before and after](#before-and-after)
- [Validation and field behavior](#validation-and-field-behavior)
- [Examples](#examples)
  - [Text](#text)
  - [Dropdown](#dropdown)
  - [Several values](#several-values)
  - [Checkboxes and switches](#checkboxes-and-switches)
  - [A checkbox for each entry](#a-checkbox-for-each-entry)
  - [Radio buttons](#radio-buttons)
  - [Dates and times](#dates-and-times)
  - [Schemas](#schemas)
  - [Saves that fail](#saves-that-fail)
- [Fields in your own components](#fields-in-your-own-components)
- [Fields](#fields)
- [Common props](#common-props)

---

## Philosophy

1. **TanStack Form owns the value.** Each field reads and writes through its `useField`, so starting values, resets,
   validation, and submission work the way its docs describe.
2. **Fluent owns the field.** Each one renders a complete Fluent control inside `Field`. `fieldProps` goes to that
   `Field`, for its orientation, size, and anything else it takes.
3. **Validation is built in.** An error goes to `Field` as its `validationMessage`, so an invalid field looks and reads
   the way Fluent intends.
4. **Your handlers still run.** `onChange`, `onBlur`, and `ref` work on every field. The form has the new value before
   your `onChange` runs.

---

## Getting started

```sh
pnpm add @buildkitgg/fluentui-tanstack-form @tanstack/react-form @fluentui/react-components @fluentui/react-datepicker-compat @fluentui/react-timepicker-compat
```

React 19.2 or later, TanStack Form, and the Fluent UI packages are peer dependencies.

Create a form inside your `FluentProvider`, then give it to each field along with a name:

```tsx
import { DropdownField, Form, InputField } from "@buildkitgg/fluentui-tanstack-form"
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
    <Form form={form}>
      <InputField form={form} name="name" label="Name" required="Enter a name" />
      <DropdownField form={form} name="role" label="Role" required="Choose a role" options={roles} />
      <Button type="submit">Save</Button>
    </Form>
  )
}
```

`Form` is a `form` element that checks the values, then runs your form's `onSubmit`. It also stops the page from
reloading, and turns off the browser's own messages, which would cover the fields' errors.

`ComboboxField`, `DatePickerField`, `DropdownField`, `SpinButtonField`, and `TimePickerField` give `null` once they're
empty, so they only accept a name whose value can be `null`. Give `defaultValues` a type that says so, as `newMember`
does here.

---

## Before and after

Without this package, every field repeats the same `form.Field`, `Field`, and event handling:

```tsx
<form.Field name="email" validators={{ onBlur: ({ value }) => (value ? undefined : "Enter your email") }}>
  {(field) => (
    <Field label="Email" hint="We'll send your receipt here" required validationMessage={field.state.meta.errors[0]}>
      <Input
        name={field.name}
        value={field.state.value}
        onChange={(_, data) => field.handleChange(data.value)}
        onBlur={field.handleBlur}
      />
    </Field>
  )}
</form.Field>
```

With `InputField`, you describe the field and nothing else:

```tsx
<InputField form={form} name="email" label="Email" hint="We'll send your receipt here" required="Enter your email" />
```

The field also does what TanStack Form leaves to you: it takes focus after a failed submit, and clears its error as soon
as it's corrected.

---

## Validation and field behavior

Give `required` a message to mark the field and show that message when it's empty. Put your other checks in
`validators`, as on TanStack Form's `form.Field`:

```tsx
<InputField
  form={form}
  name="email"
  label="Email"
  required="Enter your email"
  validators={{
    onBlur: ({ value }) => (value.includes("@") ? undefined : "Enter an email address, such as ada@example.com")
  }}
/>
```

- When a schema or your own rule checks for an empty value, use `required` without a message. It then only marks the
  field. See [schemas](#schemas).
- An empty value is `null`, `undefined`, an empty string, or an empty list. A checkbox or switch counts as empty while
  it's off. Zero is a value.
- An error shows once someone has used the field or tried to save.
- A `required` message is checked when focus leaves the field and on submit, before your own `onBlur` validator.
- An error from an `onBlur` validator clears as soon as the field is corrected, so you don't need a listener for it.
- After a failed submit, the first invalid field on the page takes focus, passing over disabled ones. You don't need
  `onSubmitInvalid` for it.
- An error returned for the field from the form's `onSubmitAsync` validator shows until the field is edited.
- `disabled` locks a field but keeps its value in the submitted data.
- `fieldProps` can hold a message of your own, with `validationMessage` and `validationState`. The form's error replaces
  it.
- `ComboboxField` drops text that isn't an option when focus leaves, and `SpinButtonField` saves a typed number then.

---

## Examples

### Text

```tsx
<InputField form={form} name="email" label="Email" type="email" autoComplete="email" placeholder="ada@example.com" />
<TextareaField form={form} name="notes" label="Notes" rows={4} />
```

### Dropdown

`DropdownField` holds the chosen option's `value` and shows its `text`. With `clearable`, people can empty it, which
gives `null`:

```tsx
<DropdownField
  form={form}
  name="role"
  label="Role"
  placeholder="Choose a role"
  clearable
  options={[
    { value: "editor", text: "Editor" },
    { value: "viewer", text: "Viewer" }
  ]}
/>
```

`ComboboxField` takes the same `options` and filters them while someone types.

### Several values

`TagPickerField` holds a list of values and shows a tag for each one. The name must be a `string[]` in your form:

```tsx
<TagPickerField form={form} name="topics" label="Topics" options={topics} placeholder="Search topics" />
```

### Checkboxes and switches

Both show their label beside the control. `required` means it has to be on:

```tsx
<CheckboxField form={form} name="terms" label="I accept the terms" required="Accept the terms to continue" />
<SwitchField form={form} name="updates" label="Email me updates" />
```

### A checkbox for each entry

A name can point inside an object or a list, so each entry can have its own checkbox while the rest of the value stays
as it is:

```tsx
<CheckboxField form={form} name="channels.email" label="Email" />
<CheckboxField form={form} name="channels.sms" label="Text message" />
```

In a list, include the entry's position, as in `permissions[0].isAllowed`.

### Radio buttons

`RadioGroupField` takes `options` with a `value` and `label`. For your own layout, pass Fluent's `Radio` as children
instead:

```tsx
<RadioGroupField form={form} name="plan" label="Plan" required="Choose a plan" options={plans} layout="horizontal" />
```

### Dates and times

These hold a `Date`. Pass `strings` and `formatDate` to translate the date picker:

```tsx
<DatePickerField form={form} name="startsOn" label="Start date" required="Choose a start date" formatDate={formatDate} />
<TimePickerField form={form} name="startsAt" label="Start time" startHour={8} endHour={18} />
```

### Schemas

A schema can check the whole form, such as one from Zod. Leave the messages to the schema, and use `required` on its own
to mark a field:

```tsx
import { DropdownField, Form, InputField } from "@buildkitgg/fluentui-tanstack-form"
import { Button } from "@fluentui/react-components"
import { useForm } from "@tanstack/react-form"
import { z } from "zod"

const memberSchema = z.object({
  name: z.string().trim().min(1, "Enter a name"),
  role: z.string("Choose a role")
})

type Member = z.infer<typeof memberSchema>

const roles = [
  { value: "editor", text: "Editor" },
  { value: "viewer", text: "Viewer" }
]

const newMember: { name: string; role: string | null } = { name: "", role: null }

export function MemberForm({ onSave }: { onSave: (member: Member) => void }) {
  const form = useForm({
    defaultValues: newMember,
    validators: { onBlur: memberSchema },
    onSubmit: ({ value }) => onSave(memberSchema.parse(value))
  })

  return (
    <Form form={form}>
      <InputField form={form} name="name" label="Name" required />
      <DropdownField form={form} name="role" label="Role" required options={roles} />
      <Button type="submit">Save</Button>
    </Form>
  )
}
```

`onBlur` checks the form when focus leaves a field, and again on submit. A field shows its error once someone has used
it or tried to save.

TanStack Form submits the values as they were entered. `parse` turns them into what the schema gives back: here, a
trimmed name and a `role` that's always a `string`.

### Saves that fail

`FormError` shows an error about the whole form in Fluent's `MessageBar`, and screen readers announce it. Save in
`onSubmitAsync`, and return a message when that fails:

```tsx
const form = useForm({
  defaultValues: newMember,
  validators: {
    onSubmitAsync: async ({ value }) => {
      const isSaved = await onSave(value)

      return isSaved ? undefined : "We couldn't save this member. Try again."
    }
  }
})

return (
  <Form form={form}>
    <InputField form={form} name="name" label="Name" required="Enter a name" />
    <FormError form={form} />
    <Button type="submit">Save</Button>
  </Form>
)
```

`onSubmitAsync` runs once every field is valid. To show the error on a field instead, return
`{ fields: { name: "That name is taken" } }`. Add `form` beside `fields` to show one in both places.

The error stays until someone edits a field or saves again. A schema's error shows there too when it has no `path`, as
from Zod's `refine` on the whole object.

---

## Fields in your own components

`FormWithValues` is the type of any form with the values you name:

```tsx
import { InputField, type FormWithValues } from "@buildkitgg/fluentui-tanstack-form"

export function EmailField({ form }: { form: FormWithValues<{ email: string }> }) {
  return <InputField form={form} name="email" label="Email" required="Enter your email" />
}
```

---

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

The controls come from
[`fluentui-form-controls`](https://github.com/betterapps-hq/buildkit/blob/main/packages/fluentui/fluentui-form-controls/README.md),
which describes each one. See [forms](https://github.com/betterapps-hq/buildkit/blob/main/docs/forms.md) for how the
form packages fit together.

---

## Common props

| Prop                                         | Purpose                                                                      |
| -------------------------------------------- | ---------------------------------------------------------------------------- |
| `form`                                       | The form from `useForm`                                                      |
| `name`                                       | The field in the form's values. It has to hold this control's kind of value  |
| `label`, `hint`                              | As on Fluent's `Field`                                                       |
| `required`                                   | Marks the field. Give it a message to also show that when the field is empty |
| `validators`, `listeners`, `asyncDebounceMs` | As on TanStack Form's `form.Field`                                           |
| `defaultValue`                               | As on `form.Field`. For most forms, prefer `useForm({ defaultValues })`      |
| `disabled`                                   | Locks the field but keeps its value in the submitted data                    |
| `fieldProps`                                 | Anything else for Fluent's `Field`, such as `orientation` or `size`          |

Everything else goes to the Fluent control, such as `placeholder`, `options`, or `className`. `onChange` gets the new
value itself, not an event.
