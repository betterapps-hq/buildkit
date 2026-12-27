import { MessageBar, MessageBarBody } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import { useFormState, type Control, type FieldValues } from "react-hook-form"
import { getFormErrorMessage } from "./getFormErrorMessage.js"

export type FormErrorProps<TValues extends FieldValues, TContext, TTransformedValues> = Omit<
  ComponentProps<typeof MessageBar>,
  "children" | "intent"
> & {
  /** What `useForm` or `useFormContext` returned. */
  form: { control: Control<TValues, TContext, TTransformedValues> }
}

/** Shows an error about the whole form in Fluent's `MessageBar`, such as a save that failed. Without one, it shows nothing. */
export function FormError<TValues extends FieldValues, TContext, TTransformedValues>({
  form,
  ...props
}: FormErrorProps<TValues, TContext, TTransformedValues>) {
  const { errors } = useFormState({ control: form.control })
  const message = getFormErrorMessage(errors)

  if (!message) {
    return null
  }

  // Fluent names a message bar after its title, and announces it only in an app with an `AriaLiveAnnouncer`. This one
  // has no title, and is an alert so that it's always announced.
  return (
    <MessageBar role="alert" aria-labelledby={undefined} {...props} intent="error">
      <MessageBarBody>{message}</MessageBarBody>
    </MessageBar>
  )
}
