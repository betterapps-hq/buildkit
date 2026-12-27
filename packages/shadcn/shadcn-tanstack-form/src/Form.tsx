import type { AnyFormApi } from "@tanstack/react-form"
import type { ComponentProps } from "react"
import type { FormWithValues } from "./types.js"

export type FormProps = Omit<ComponentProps<"form">, "onSubmit"> & {
  /** What `useForm` returned. Its own `onSubmit` runs with the values once they're valid. */
  form: FormWithValues<unknown>
}

/**
 * A `form` element that validates and submits a TanStack Form form. The browser's own validation is off, so its
 * messages don't cover the fields' errors.
 */
export function Form({ form: formWithValues, ...props }: FormProps) {
  // SAFETY: only forms from `useForm` match FormWithValues, and each of them is a FormApi.
  const form = formWithValues as AnyFormApi

  return (
    <form
      noValidate
      {...props}
      onSubmit={(event) => {
        // React also reports a submit from another form in a dialog that's opened inside this one.
        if (event.target !== event.currentTarget) {
          return
        }

        event.preventDefault()

        // An error from the last save can make TanStack Form refuse the next one, so clear it to let people try again.
        if (form.state.errorMap.onSubmit) {
          form.setErrorMap({ onSubmit: undefined })
        }

        void form.handleSubmit()
      }}
    />
  )
}
