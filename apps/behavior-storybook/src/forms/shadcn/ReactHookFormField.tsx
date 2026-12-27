import { Controller, type UseFormReturn } from "react-hook-form"
import { ExampleControl, type AnyFieldBinding } from "./ExampleControl.js"
import { getRequiredError, type ExampleFieldProps, type StartingValues } from "./exampleFields.js"

/** Any one of the controls, connected by hand to a React Hook Form form. */
export function ReactHookFormField({
  name,
  form,
  isRequired,
  disabled,
  hint
}: ExampleFieldProps<UseFormReturn<StartingValues>>) {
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
