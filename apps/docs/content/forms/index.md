# Forms

Build a form from fields that already have their label, required mark, hint, and errors. Your form library still owns
the values, validation, and submission. The fields use your own component library, and are named after the control they
hold.

## Choose your package

| UI library | React Hook Form                                                   | TanStack Form                                                 |
| ---------- | ----------------------------------------------------------------- | ------------------------------------------------------------- |
| shadcn     | [`shadcn-react-hook-form`](/packages/shadcn-react-hook-form/)     | [`shadcn-tanstack-form`](/packages/shadcn-tanstack-form/)     |
| Fluent UI  | [`fluentui-react-hook-form`](/packages/fluentui-react-hook-form/) | [`fluentui-tanstack-form`](/packages/fluentui-tanstack-form/) |

Each guide covers setup, every field, schemas, and saves that fail.

## Build a form

This one uses shadcn and TanStack Form. The other packages work the same way:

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

`name` only accepts a value the field can hold, so a typo or the wrong field is a type error. If the form isn't valid,
each error shows under its field and focus moves to the first one to fix.

## Start a new app with forms

`buildkit create` can set up your UI library, form library, and the fields for you, with a sample form at
`/example-form`:

```sh
npx @buildkitgg/cli create app my-app --ui shadcn
```

For Fluent UI, pass `--ui fluentui`. The fields use TanStack Form unless you add `--set shadcn.forms=react-hook-form` or
`--set fluentui.forms=react-hook-form`.

See the [`buildkit` CLI guide](/packages/cli/) for the other choices.

## Use another form library

[`shadcn-form-controls`](/packages/shadcn-form-controls/) and
[`fluentui-form-controls`](/packages/fluentui-form-controls/) hold the same controls without a form library. Each takes
a plain `value` and `onChange`.
