import { FieldError } from "@buildkitgg/shadcn/field"
import type { ComponentProps } from "react"
import type { FormWithValues } from "./types.js"
import { useFormErrorMessage } from "./useFormErrorMessage.js"

export type FormErrorProps = Omit<ComponentProps<typeof FieldError>, "children" | "errors"> & {
  /** What `useForm` returned. */
  form: FormWithValues<unknown>
}

/** Shows an error about the whole form in shadcn's `FieldError`, such as a save that failed. Without one, it shows nothing. */
export function FormError({ form, ...props }: FormErrorProps) {
  const message = useFormErrorMessage(form)

  return <FieldError {...props}>{message}</FieldError>
}
