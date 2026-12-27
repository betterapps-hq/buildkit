import { Controller, type UseFormReturn } from "react-hook-form"
import { ExampleControl, type AnyFieldBinding } from "./ExampleControl.js"
import { getRequiredError, type ExampleFieldName, type StartingValues } from "./exampleFields.js"

type ReactHookFormFieldProps = {
  name: ExampleFieldName
  form: UseFormReturn<StartingValues>
  isRequired: boolean
  disabled?: boolean
  hint?: string
}

/** Any one of the controls, in a React Hook Form form. */
export function ReactHookFormField({ name, form, isRequired, disabled, hint }: ReactHookFormFieldProps) {
  return (
    <Controller
      name={name}
      control={form.control}
      rules={{ validate: (value) => (isRequired ? getRequiredError(name, value) : undefined) }}
      render={({ field, fieldState }) => (
        <ExampleControl
          // SAFETY: Controller passes the value that belongs to its name, which a union of names can't show.
          field={{ ...field, disabled: disabled || field.disabled || false } as AnyFieldBinding}
          required={isRequired}
          hint={hint}
          error={fieldState.error?.message}
        />
      )}
    />
  )
}
