import { MessageBar, MessageBarBody } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import type { FormWithValues } from "./types.js"
import { useFormErrorMessage } from "./useFormErrorMessage.js"

export type FormErrorProps = Omit<ComponentProps<typeof MessageBar>, "children" | "intent"> & {
  /** What `useForm` returned. */
  form: FormWithValues<unknown>
}

/** Shows an error about the whole form in Fluent's `MessageBar`, such as a save that failed. Without one, it shows nothing. */
export function FormError({ form, ...props }: FormErrorProps) {
  const message = useFormErrorMessage(form)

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
