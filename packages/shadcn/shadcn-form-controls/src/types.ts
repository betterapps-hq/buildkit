import type { Ref } from "react"
import type { FormFieldControlProps, FormFieldProps } from "./FormField.js"

/** How a form passes a value to a control. React Hook Form's `field` and TanStack Form's `handleChange` both fit. */
export type ControlledValue<TValue, TEmpty = null> = {
  /** Null or undefined while nothing is chosen. */
  value: TValue | null | undefined
  /** Takes the value itself, never a DOM event. `TEmpty` is what it takes once emptied, if the control can be. */
  onChange: (value: TValue | TEmpty) => void
}

/** The same for a control that holds several values, whose empty value is an empty list. */
export type ControlledValues = {
  value: string[] | null | undefined
  onChange: (value: string[]) => void
}

/** The value a control's `onChange` gives, read from its props. */
export type ControlValue<TControlProps> = TControlProps extends { onChange: (value: infer TValue) => void }
  ? TValue
  : never

/** What a form library knows about one field, in the same terms for each library. */
export type FieldBinding<TValue> = {
  name: string
  value: TValue | null | undefined
  onChange: (value: TValue) => void
  onBlur: () => void
  /** Gets the element to focus after a failed submit. */
  ref: Ref<HTMLElement>
  disabled: boolean
  isInvalid: boolean
  /** The error's text. An invalid field may not have any. */
  error?: string
}

/** What every field takes, whichever form library it's connected to. */
export type FieldOptions = Pick<FormFieldProps, "hint" | "label"> & {
  /**
   * Marks the field as required. Give it a message, such as "Choose a city", to also show that message when the field is
   * empty. Leave it as true when a schema or your own rule checks the field.
   */
  required?: boolean | string
  /** Locks the control but keeps its value in the submitted data. */
  disabled?: boolean
  /** Anything else for `FormField`, such as `orientation` or a `className`. */
  fieldProps?: Omit<FormFieldProps, "children" | "error" | "hint" | "isInvalid" | "label" | "required">
}

/** What a field takes for the control inside it: the control's own props, without the ones the form and field set. */
export type FieldControlProps<TControlProps extends { onChange: unknown }> = Omit<
  TControlProps,
  keyof FieldOptions | keyof FormFieldControlProps | "name" | "onChange" | "value"
> & {
  /** Runs with the new value, once the form has it. */
  onChange?: TControlProps["onChange"]
}
