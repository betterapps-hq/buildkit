import { FieldError } from "@buildkitgg/shadcn/field"
import type { ComponentProps } from "react"
import { useFormState, type Control, type FieldValues } from "react-hook-form"
import { getFormErrorMessage } from "./getFormErrorMessage.js"

export type FormErrorProps<TValues extends FieldValues, TContext, TTransformedValues> = Omit<
  ComponentProps<typeof FieldError>,
  "children" | "errors"
> & {
  /** What `useForm` or `useFormContext` returned. */
  form: { control: Control<TValues, TContext, TTransformedValues> }
}

/** Shows an error about the whole form in shadcn's `FieldError`, such as a save that failed. Without one, it shows nothing. */
export function FormError<TValues extends FieldValues, TContext, TTransformedValues>({
  form,
  ...props
}: FormErrorProps<TValues, TContext, TTransformedValues>) {
  const { errors } = useFormState({ control: form.control })
  const message = getFormErrorMessage(errors)

  return <FieldError {...props}>{message}</FieldError>
}
