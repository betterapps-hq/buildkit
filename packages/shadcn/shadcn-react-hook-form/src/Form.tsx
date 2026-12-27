import type { ComponentProps } from "react"
import type { FieldValues, SubmitErrorHandler, SubmitHandler, UseFormHandleSubmit } from "react-hook-form"

export type FormProps<TValues extends FieldValues, TTransformedValues> = Omit<ComponentProps<"form">, "onSubmit"> & {
  /** What `useForm` or `useFormContext` returned. */
  form: { handleSubmit: UseFormHandleSubmit<TValues, TTransformedValues> }
  /** Runs with the form's values once they're valid. */
  onSubmit: SubmitHandler<TTransformedValues>
  /** Runs with the form's errors when they aren't. */
  onInvalid?: SubmitErrorHandler<TValues>
}

/**
 * A `form` element that validates and submits a React Hook Form form. The browser's own validation is off, so its
 * messages don't cover the fields' errors.
 */
export function Form<TValues extends FieldValues, TTransformedValues>({
  form,
  onSubmit,
  onInvalid,
  ...props
}: FormProps<TValues, TTransformedValues>) {
  return (
    <form
      noValidate
      {...props}
      onSubmit={(event) => {
        // React also reports a submit from another form in a dialog that's opened inside this one.
        if (event.target === event.currentTarget) {
          void form.handleSubmit(onSubmit, onInvalid)(event)
        }
      }}
    />
  )
}
