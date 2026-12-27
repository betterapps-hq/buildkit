import type { TanstackExampleForm } from "../useTanstackExampleForm.js"
import { ExampleControl, type AnyFieldBinding } from "./ExampleControl.js"
import { getRequiredError, type ExampleFieldName, type StartingValues } from "./exampleFields.js"

type TanstackFormFieldProps = {
  name: ExampleFieldName
  form: TanstackExampleForm<StartingValues>
  isRequired: boolean
  disabled?: boolean
  hint?: string
}

/** Any one of the controls, in a TanStack Form form. */
export function TanstackFormField({ name, form, isRequired, disabled = false, hint }: TanstackFormFieldProps) {
  return (
    <form.Field
      name={name}
      validators={{ onBlur: ({ value }) => (isRequired ? getRequiredError(name, value) : undefined) }}
    >
      {(field) => {
        const binding = {
          name: field.name,
          value: field.state.value,
          onChange: field.handleChange,
          onBlur: field.handleBlur,
          disabled
        }

        return (
          <ExampleControl
            // SAFETY: form.Field passes the value that belongs to its name, which a union of names can't show.
            field={binding as AnyFieldBinding}
            required={isRequired}
            hint={hint}
            error={field.state.meta.errors[0]}
          />
        )
      }}
    </form.Field>
  )
}
