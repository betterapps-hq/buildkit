# @buildkitgg/fluentui-react-hook-form

Fluent UI v9 form fields for React Hook Form.

Each field is a Fluent control inside Fluent's `Field`, already connected to your form. You don't write `Controller` for
it, and its label, required mark, hint, and error all show through `Field`. A failed save moves focus to the first
invalid field, and a field only accepts the names in your form that hold its kind of value.

Use these fields when React Hook Form owns your form's state, and the form should look and behave like the rest of your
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

1. **React Hook Form owns the value.** Each field reads and writes through its `useController`, so starting values,
   resets, validation, and submission work the way its docs describe.
2. **Fluent owns the field.** Each one renders a complete Fluent control inside `Field`. `fieldProps` goes to that
   `Field`, for its orientation, size, and anything else it takes.
3. **Validation is built in.** An error goes to `Field` as its `validationMessage`, so an invalid field looks and reads
   the way Fluent intends.
4. **Your handlers still run.** `onChange`, `onBlur`, and `ref` work on every field. The form has the new value before
   your `onChange` runs.

---

## Getting started

```sh
pnpm add @buildkitgg/fluentui-react-hook-form react-hook-form @fluentui/react-components @fluentui/react-datepicker-compat @fluentui/react-timepicker-compat
```

React 19.2 or later, React Hook Form, and the Fluent UI packages are peer dependencies.

Create a form inside your `FluentProvider`, then give it to each field along with a name:

```tsx
import { DropdownField, Form, InputField } from "@buildkitgg/fluentui-react-hook-form"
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
    <Form form={form} onSubmit={onSave}>
      <InputField form={form} name="name" label="Name" required="Enter a name" />
      <DropdownField form={form} name="role" label="Role" required="Choose a role" options={roles} />
      <Button type="submit">Save</Button>
    </Form>
  )
}
```

`mode: "onTouched"` shows an error when focus leaves a field, then clears it as soon as it's corrected.

`Form` is a `form` element that checks the values, then gives them to `onSubmit`. It also turns off the browser's own
messages, which would cover the fields' errors. When the values aren't valid, it calls `onInvalid` instead, if you pass
one.

---

## Before and after

Without this package, every field repeats the same `Controller`, `Field`, and event handling:

```tsx
<Controller
  name="email"
  control={form.control}
  rules={{ required: "Enter your email" }}
  render={({ field, fieldState }) => (
    <Field label="Email" hint="We'll send your receipt here" required validationMessage={fieldState.error?.message}>
      <Input
        name={field.name}
        ref={field.ref}
        value={field.value ?? ""}
        onChange={(_, data) => field.onChange(data.value)}
        onBlur={field.onBlur}
      />
    </Field>
  )}
/>
```

With `InputField`, you describe the field and nothing else:

```tsx
<InputField form={form} name="email" label="Email" hint="We'll send your receipt here" required="Enter your email" />
```

---

## Validation and field behavior

Give `required` a message to mark the field and show that message when it's empty. Put your other checks in `rules`, as
on React Hook Form's `Controller`:

```tsx
<InputField
  form={form}
  name="email"
  label="Email"
  required="Enter your email"
  rules={{ pattern: { value: /^[^\s@]+@[^\s@]+$/, message: "Enter an email address, such as ada@example.com" } }}
/>
```

- When a schema or your own rule checks for an empty value, use `required` without a message. It then only marks the
  field. See [schemas](#schemas).
- An empty value is `null`, `undefined`, an empty string, or an empty list. A checkbox or switch counts as empty while
  it's off. Zero is a value.
- Before the first submit, an error clears as soon as the field is corrected, whichever `mode` you use. After that, your
  form's `reValidateMode` decides.
- `form.setError` shows a server's error on the field until it's edited.
- `disabled` on a field keeps its value in the submitted data. `useForm({ disabled: true })` locks every field, and
  React Hook Form then leaves their values out.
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

In a list, include the entry's position, as in `permissions.0.isAllowed`.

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

A schema can check the whole form, such as one from Zod with its resolver:

```sh
pnpm add zod @hookform/resolvers
```

Leave the messages to the schema, and use `required` on its own to mark a field:

```tsx
import { DropdownField, Form, InputField } from "@buildkitgg/fluentui-react-hook-form"
import { Button } from "@fluentui/react-components"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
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

export function MemberForm({ onSave }: { onSave: (member: Member) => void }) {
  const form = useForm({ resolver: zodResolver(memberSchema), defaultValues: { name: "" }, mode: "onTouched" })

  return (
    <Form form={form} onSubmit={onSave}>
      <InputField form={form} name="name" label="Name" required />
      <DropdownField form={form} name="role" label="Role" required options={roles} />
      <Button type="submit">Save</Button>
    </Form>
  )
}
```

`role` has no starting value, so nothing is chosen at first. `onSubmit` gets what the schema gives back: here, a trimmed
name and a `role` that's always a `string`.

### Saves that fail

`FormError` shows an error about the whole form in Fluent's `MessageBar`, and screen readers announce it. Set one on
`root` when a save fails:

```tsx
<Form
  form={form}
  onSubmit={async (member) => {
    const isSaved = await onSave(member)

    if (!isSaved) {
      form.setError("root", { message: "We couldn't save this member. Try again." })
    }
  }}
>
  <InputField form={form} name="name" label="Name" required="Enter a name" />
  <FormError form={form} />
  <Button type="submit">Save</Button>
</Form>
```

The error stays until the next save. A schema's error shows there too when it has no `path`, as from Zod's `refine` on
the whole object.

---

## Fields in your own components

Inside a `FormProvider`, `useFormContext` gives a component the form:

```tsx
import { InputField } from "@buildkitgg/fluentui-react-hook-form"
import { useFormContext } from "react-hook-form"

export function EmailField() {
  const form = useFormContext<{ email: string }>()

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

| Prop                               | Purpose                                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| `form`                             | The form from `useForm` or `useFormContext`                                               |
| `name`                             | The field in the form's values. It has to hold this control's kind of value               |
| `label`, `hint`                    | As on Fluent's `Field`                                                                    |
| `required`                         | Marks the field. Give it a message to also show that when the field is empty              |
| `rules`                            | React Hook Form's rules, apart from `required`                                            |
| `defaultValue`, `shouldUnregister` | As on React Hook Form's `Controller`. For most forms, prefer `useForm({ defaultValues })` |
| `disabled`                         | Locks the field but keeps its value in the submitted data                                 |
| `fieldProps`                       | Anything else for Fluent's `Field`, such as `orientation` or `size`                       |

Everything else goes to the Fluent control, such as `placeholder`, `options`, or `className`. `onChange` gets the new
value itself, not an event.
