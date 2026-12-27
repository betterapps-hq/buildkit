import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@buildkitgg/shadcn/field"
import { useId, type ComponentProps, type ReactNode } from "react"

/** What links a control to its field. Spread it onto the element that takes focus, such as `Input`. */
export type FormFieldControlProps = {
  id: string
  "aria-labelledby": string
  "aria-describedby": string | undefined
  "aria-invalid": true | undefined
  "aria-required": true | undefined
}

export type FormFieldProps = Omit<ComponentProps<typeof Field>, "children" | "data-invalid"> & {
  label: ReactNode
  /** Marks the label, and tells screen readers the control is required. The form still does the validating. */
  required?: boolean
  /** Help that stays below the control. */
  hint?: ReactNode
  /** The form's error for this field, if it has one. */
  error?: ReactNode
  /** Turns the field red. Having an `error` does too, so this is for an error with no text. */
  isInvalid?: boolean
  /** Which side of the label the control sits on, when `orientation` puts them side by side. */
  controlPosition?: "start" | "end"
  children: (control: FormFieldControlProps) => ReactNode
}

/**
 * shadcn's `Field` with its label, required mark, hint, and error, linked to the control so screen readers announce them.
 */
export function FormField({
  label,
  required = false,
  hint,
  error,
  isInvalid = Boolean(error),
  orientation = "vertical",
  controlPosition = "end",
  children,
  ...props
}: FormFieldProps) {
  const id = useId()
  const labelId = `${id}-label`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const hasHint = Boolean(hint)
  const hasError = Boolean(error)

  const control = children({
    id,
    "aria-labelledby": labelId,
    "aria-describedby": [hasError && errorId, hasHint && hintId].filter(Boolean).join(" ") || undefined,
    "aria-invalid": isInvalid || undefined,
    "aria-required": required || undefined
  })

  const fieldLabel = (
    <FieldLabel id={labelId} htmlFor={id}>
      <span>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </span>
    </FieldLabel>
  )

  const messages = (
    <>
      {hasHint && <FieldDescription id={hintId}>{hint}</FieldDescription>}
      {hasError && <FieldError id={errorId}>{error}</FieldError>}
    </>
  )

  if (orientation === "vertical") {
    return (
      <Field {...props} data-invalid={isInvalid}>
        {fieldLabel}
        {control}
        {messages}
      </Field>
    )
  }

  return (
    <Field {...props} orientation={orientation} data-invalid={isInvalid}>
      {controlPosition === "start" && control}
      <FieldContent>
        {fieldLabel}
        {messages}
      </FieldContent>
      {controlPosition === "end" && control}
    </Field>
  )
}
