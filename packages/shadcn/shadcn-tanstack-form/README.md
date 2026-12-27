# @buildkitgg/shadcn-tanstack-form

shadcn form fields for TanStack Form.

Each field is a shadcn control with its label, required mark, hint, and error, already connected to your form. You don't
write `form.Field`, ids, or ARIA attributes for it. A failed save moves focus to the first invalid field, and a field
only accepts the names in your form that hold its kind of value.

Use these fields when TanStack Form owns your form's state, and the form should look and behave like the rest of your
shadcn app.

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
  - [Select](#select)
  - [Several values](#several-values)
  - [Checkboxes and switches](#checkboxes-and-switches)
  - [A checkbox for each entry](#a-checkbox-for-each-entry)
  - [Radio and toggle groups](#radio-and-toggle-groups)
  - [Dates](#dates)
  - [Schemas](#schemas)
  - [Saves that fail](#saves-that-fail)
- [Fields in your own components](#fields-in-your-own-components)
- [Fields](#fields)
- [Common props](#common-props)

---

## Philosophy

1. **TanStack Form owns the value.** Each field reads and writes through its `useField`, so starting values, resets,
   validation, and submission work the way its docs describe.
2. **Your shadcn components own the look.** The fields render the components in your app, so your theme and your changes
   to them apply. `fieldProps` goes to the `Field` around the control.
3. **Validation is built in.** An error turns the field red and shows below the control. Screen readers announce the
   label, hint, error, and required state.
4. **Your handlers still run.** `onChange`, `onBlur`, and `ref` work on every field. The form has the new value before
   your `onChange` runs.

---

## Getting started

The fields use your app's own shadcn components. Set up
[`@buildkitgg/shadcn-sync`](https://github.com/betterapps-hq/buildkit/blob/main/packages/shadcn/shadcn-sync/README.md)
in the app first, so it has a generated `@buildkitgg/shadcn`, then add the fields:

```sh
pnpm add @buildkitgg/shadcn-tanstack-form @tanstack/react-form
```

React 19.2 or later and TanStack Form are peer dependencies.

Create a form, then give it to each field along with a name:

```tsx
import { Form, InputField, SelectField } from "@buildkitgg/shadcn-tanstack-form"
import { Button } from "@buildkitgg/shadcn/button"
import { useForm } from "@tanstack/react-form"

type Member = { name: string; role: string | null }

const newMember: Member = { name: "", role: null }

const roles = [
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" }
]

export function MemberForm({ onSave }: { onSave: (member: Member) => void }) {
  const form = useForm({ defaultValues: newMember, onSubmit: ({ value }) => onSave(value) })

  return (
    <Form form={form}>
      <InputField form={form} name="name" label="Name" required="Enter a name" />
      <SelectField form={form} name="role" label="Role" required="Choose a role" items={roles} />
      <Button type="submit">Save</Button>
    </Form>
  )
}
```

`Form` is a `form` element that checks the values, then runs your form's `onSubmit`. It also stops the page from
reloading, and turns off the browser's own messages, which would cover the fields' errors.

`ComboboxField`, `DatePickerField`, `SelectField`, and `ToggleGroupField` give `null` once they're empty, so they only
accept a name whose value can be `null`. Give `defaultValues` a type that says so, as `newMember` does here. With
`multiple`, they give an empty list instead.

---

## Before and after

Without this package, every field repeats the same `form.Field`, handlers, ids, and ARIA attributes:

```tsx
<form.Field name="email" validators={{ onBlur: ({ value }) => (value ? undefined : "Enter your email") }}>
  {(field) => (
    <Field data-invalid={!field.state.meta.isValid}>
      <FieldLabel htmlFor="email">
        Email <span aria-hidden="true">*</span>
      </FieldLabel>
      <Input
        id="email"
        name={field.name}
        value={field.state.value}
        onChange={(event) => field.handleChange(event.target.value)}
        onBlur={field.handleBlur}
        aria-required
        aria-invalid={!field.state.meta.isValid}
        aria-describedby="email-error email-hint"
      />
      <FieldError id="email-error">{field.state.meta.errors[0]}</FieldError>
      <FieldDescription id="email-hint">We'll send your receipt here</FieldDescription>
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
- `ComboboxField` drops text that isn't an item when focus leaves.

---

## Examples

### Text

```tsx
<InputField form={form} name="email" label="Email" type="email" autoComplete="email" placeholder="ada@example.com" />
<TextareaField form={form} name="notes" label="Notes" rows={4} />
<InputOTPField form={form} name="code" label="Code" hint="Sent to your phone" maxLength={6} groupSize={3} />
```

### Select

`SelectField` holds the chosen item's `value` and shows its `label`. To let people empty it, add an item whose value is
`null`:

```tsx
<SelectField
  form={form}
  name="role"
  label="Role"
  placeholder="Choose a role"
  items={[
    { value: null, label: "No role" },
    { value: "editor", label: "Editor" },
    { value: "viewer", label: "Viewer" }
  ]}
/>
```

`ComboboxField` takes the same `items` and filters them while someone types. `NativeSelectField` shows the browser's own
list, and holds an empty string while nothing is chosen.

### Several values

With `multiple`, `ComboboxField` holds a list of values and shows a chip for each one. The name must then be a
`string[]` in your form:

```tsx
<ComboboxField form={form} name="topics" label="Topics" multiple items={topics} placeholder="Search topics" />
```

### Checkboxes and switches

A checkbox comes before its label, and a switch after it. `required` means it has to be on:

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

### Radio and toggle groups

Both take `items` with a `value` and `label`. `ToggleGroupField` can hold several values with `multiple`:

```tsx
<RadioGroupField form={form} name="plan" label="Plan" required="Choose a plan" items={plans} />
<ToggleGroupField form={form} name="days" label="Days" multiple variant="outline" items={days} />
```

For your own layout, pass shadcn's `RadioGroupItem` or `ToggleGroupItem` as children instead.

### Dates

`DatePickerField` is shadcn's date picker recipe as one control. `calendarProps` goes to shadcn's `Calendar`, and
`formatDate` writes the chosen date your way:

```tsx
<DatePickerField
  form={form}
  name="startsOn"
  label="Start date"
  required="Choose a start date"
  calendarProps={{ disabled: { before: new Date() } }}
/>
```

### Schemas

A schema can check the whole form, such as one from Zod. Leave the messages to the schema, and use `required` on its own
to mark a field:

```tsx
import { Form, InputField, SelectField } from "@buildkitgg/shadcn-tanstack-form"
import { Button } from "@buildkitgg/shadcn/button"
import { useForm } from "@tanstack/react-form"
import { z } from "zod"

const memberSchema = z.object({
  name: z.string().trim().min(1, "Enter a name"),
  role: z.string("Choose a role")
})

type Member = z.infer<typeof memberSchema>

const roles = [
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" }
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
      <SelectField form={form} name="role" label="Role" required items={roles} />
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

`FormError` shows an error about the whole form in shadcn's error style, and screen readers announce it. Save in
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
import { InputField, type FormWithValues } from "@buildkitgg/shadcn-tanstack-form"

export function EmailField({ form }: { form: FormWithValues<{ email: string }> }) {
  return <InputField form={form} name="email" label="Email" required="Enter your email" />
}
```

---

## Fields

Each field is named after the shadcn control it holds:

| Field                                          | Value                                                                   |
| ---------------------------------------------- | ----------------------------------------------------------------------- |
| `CheckboxField`, `SwitchField`                 | `boolean`                                                               |
| `ComboboxField`                                | An item's `value`, or `null` while empty. With `multiple`, a `string[]` |
| `DatePickerField`                              | A `Date`, or `null` while empty                                         |
| `InputField`, `InputOTPField`, `TextareaField` | `string`                                                                |
| `NativeSelectField`                            | An item's `value`, or an empty string while nothing is chosen           |
| `RadioGroupField`                              | An item's `value`                                                       |
| `SelectField`                                  | An item's `value`, or `null` while empty                                |
| `SliderField`                                  | `number`                                                                |
| `ToggleGroupField`                             | An item's `value`, or `null` while empty. With `multiple`, a `string[]` |

The controls come from
[`shadcn-form-controls`](https://github.com/betterapps-hq/buildkit/blob/main/packages/shadcn/shadcn-form-controls/README.md),
which describes each one. See [forms](https://github.com/betterapps-hq/buildkit/blob/main/docs/forms.md) for how the
form packages fit together.

Everything works on shadcn's Base UI base. On Radix, everything but `ToggleGroupField` does. The React Aria base isn't
supported.

---

## Common props

| Prop                                         | Purpose                                                                                                          |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `form`                                       | The form from `useForm`                                                                                          |
| `name`                                       | The field in the form's values. It has to hold this control's kind of value                                      |
| `label`, `hint`                              | The control's name, and help that stays below it                                                                 |
| `required`                                   | Marks the field. Give it a message to also show that when the field is empty                                     |
| `validators`, `listeners`, `asyncDebounceMs` | As on TanStack Form's `form.Field`                                                                               |
| `defaultValue`                               | As on `form.Field`. For most forms, prefer `useForm({ defaultValues })`                                          |
| `disabled`                                   | Locks the field but keeps its value in the submitted data                                                        |
| `fieldProps`                                 | Anything else for shadcn's `Field`, such as a `className`, or `orientation` and `controlPosition` for the layout |

Everything else goes to the shadcn control, such as `placeholder`, `items`, or `className`. `onChange` gets the new
value itself, not an event.
