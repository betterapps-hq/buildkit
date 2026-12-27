import {
  ControlledField,
  type FieldControl,
  type FieldControlProps,
  type FormFieldProps
} from "@buildkitgg/shadcn-form-controls"
import { useField, type AnyFormApi } from "@tanstack/react-form"
import { useEffect, useEffectEvent, useRef, type ComponentType } from "react"
import { registerControl } from "./focusFirstInvalidField.js"
import { getErrorMessage } from "./getErrorMessage.js"
import type { AnyTanstackFormOptions, TanstackFormField } from "./types.js"
import { withRequired } from "./withRequired.js"

/** Where a field puts its control, unless the app says otherwise. */
type FieldLayout = Pick<FormFieldProps, "controlPosition" | "orientation">

/** Connects a control and its `FormField` to TanStack Form. Call it once per control, outside your components. */
export function connectField<TControlProps extends FieldControl>(
  Control: ComponentType<TControlProps>,
  layout?: FieldLayout
): TanstackFormField<TControlProps> {
  function ConnectedField({
    form: formWithValues,
    name,
    validators,
    listeners,
    asyncDebounceMs,
    defaultValue,
    required,
    disabled = false,
    label,
    hint,
    fieldProps,
    ...props
  }: AnyTanstackFormOptions) {
    // SAFETY: only forms from `useForm` match FormWithValues, and each of them is a FormApi.
    const form = formWithValues as AnyFormApi
    const controlRef = useRef<HTMLElement>(null)

    const field = useField({
      form,
      name,
      validators: withRequired(validators, required === true ? undefined : required || undefined),
      listeners,
      asyncDebounceMs,
      defaultValue
    })

    const { value, meta } = field.state

    // A schema for the whole form also reports fields that nobody has reached yet. Saving marks every field as touched.
    const errors = meta.isTouched ? meta.errors : []

    useEffect(() => registerControl(form, name, controlRef), [form, name])

    const checkCorrectedValue = useEffectEvent(() => {
      if (field.getMeta().errorMap.onBlur !== undefined || form.state.errorMap.onBlur !== undefined) {
        void field.validate("blur")
      }
    })

    // An error from leaving a field would otherwise stay until focus leaves one again, including an error about the
    // whole form. This also covers a value the app sets itself.
    useEffect(() => checkCorrectedValue(), [value])

    // SAFETY: what's left is the control's own props, which TypeScript can't tell apart here.
    const controlProps = props as FieldControlProps<TControlProps> & typeof props

    return (
      <ControlledField<TControlProps>
        {...controlProps}
        control={Control}
        label={label}
        hint={hint}
        fieldProps={{ ...layout, ...fieldProps }}
        required={required}
        field={{
          name: field.name,
          value,
          onChange: field.handleChange,
          onBlur: field.handleBlur,
          ref: controlRef,
          disabled,
          isInvalid: errors.length > 0,
          error: getErrorMessage(errors)
        }}
      />
    )
  }

  // SAFETY: TanstackFormField describes this same component, with names and values checked against the app's form.
  return ConnectedField as TanstackFormField<TControlProps>
}
