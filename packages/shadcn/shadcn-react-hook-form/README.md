# @buildkitgg/shadcn-react-hook-form

shadcn form fields for React Hook Form.

Each field is a shadcn control with its label, required mark, hint, and error, already connected to your form. You don't
write `Controller`, ids, or ARIA attributes for it. A failed save moves focus to the first invalid field, and a field
only accepts the names in your form that hold its kind of value.

Use these fields when React Hook Form owns your form's state, and the form should look and behave like the rest of your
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

1. **React Hook Form owns the value.** Each field reads and writes through its `useController`, so starting values,
   resets, validation, and submission work the way its docs describe.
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
pnpm add @buildkitgg/shadcn-react-hook-form react-hook-form
```

React 19.2 or later and React Hook Form are peer dependencies.

Create a form, then give it to each field along with a name:

```tsx
import { Form, InputField, SelectField } from "@buildkitgg/shadcn-react-hook-form"
import { Button } from "@buildkitgg/shadcn/button"
import { useForm } from "react-hook-form"

type Member = { name: string; role: string | null }

const roles = [
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" }
]

export function MemberForm({ onSave }: { onSave: (member: Member) => void }) {
  const form = useForm<Member>({ defaultValues: { name: "", role: null }, mode: "onTouched" })

  return (
    <Form form={form} onSubmit={onSave}>
      <InputField form={form} name="name" label="Name" required="Enter a name" />
      <SelectField form={form} name="role" label="Role" required="Choose a role" items={roles} />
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

Without this package, every field repeats the same `Controller`, ids, and ARIA attributes:

```tsx
<Controller
  name="email"
  control={form.control}
  rules={{ required: "Enter your email" }}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="email">
        Email <span aria-hidden="true">*</span>
      </FieldLabel>
      <Input
        {...field}
        id="email"
        aria-required
        aria-invalid={fieldState.invalid}
        aria-describedby="email-error email-hint"
      />
      <FieldError id="email-error" errors={[fieldState.error]} />
      <FieldDescription id="email-hint">We'll send your receipt here</FieldDescription>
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

In a list, include the entry's position, as in `permissions.0.isAllowed`.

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

A schema can check the whole form, such as one from Zod with its resolver:

```sh
pnpm add zod @hookform/resolvers
```

Leave the messages to the schema, and use `required` on its own to mark a field:

```tsx
import { Form, InputField, SelectField } from "@buildkitgg/shadcn-react-hook-form"
import { Button } from "@buildkitgg/shadcn/button"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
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

export function MemberForm({ onSave }: { onSave: (member: Member) => void }) {
  const form = useForm({ resolver: zodResolver(memberSchema), defaultValues: { name: "" }, mode: "onTouched" })

  return (
    <Form form={form} onSubmit={onSave}>
      <InputField form={form} name="name" label="Name" required />
      <SelectField form={form} name="role" label="Role" required items={roles} />
      <Button type="submit">Save</Button>
    </Form>
  )
}
```

`role` has no starting value, so nothing is chosen at first. `onSubmit` gets what the schema gives back: here, a trimmed
name and a `role` that's always a `string`.

### Saves that fail

`FormError` shows an error about the whole form in shadcn's error style, and screen readers announce it. Set one on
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
import { InputField } from "@buildkitgg/shadcn-react-hook-form"
import { useFormContext } from "react-hook-form"

export function EmailField() {
  const form = useFormContext<{ email: string }>()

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

| Prop                               | Purpose                                                                                                          |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `form`                             | The form from `useForm` or `useFormContext`                                                                      |
| `name`                             | The field in the form's values. It has to hold this control's kind of value                                      |
| `label`, `hint`                    | The control's name, and help that stays below it                                                                 |
| `required`                         | Marks the field. Give it a message to also show that when the field is empty                                     |
| `rules`                            | React Hook Form's rules, apart from `required`                                                                   |
| `defaultValue`, `shouldUnregister` | As on React Hook Form's `Controller`. For most forms, prefer `useForm({ defaultValues })`                        |
| `disabled`                         | Locks the field but keeps its value in the submitted data                                                        |
| `fieldProps`                       | Anything else for shadcn's `Field`, such as a `className`, or `orientation` and `controlPosition` for the layout |

Everything else goes to the shadcn control, such as `placeholder`, `items`, or `className`. `onChange` gets the new
value itself, not an event.
