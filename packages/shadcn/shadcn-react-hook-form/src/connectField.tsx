import {
  ControlledField,
  type FieldControl,
  type FieldControlProps,
  type FormFieldProps
} from "@buildkitgg/shadcn-form-controls"
import type { ComponentType } from "react"
import { useController } from "react-hook-form"
import type { AnyReactHookFormOptions, ReactHookFormField } from "./types.js"

/** Where a field puts its control, unless the app says otherwise. */
type FieldLayout = Pick<FormFieldProps, "controlPosition" | "orientation">

/** Connects a control and its `FormField` to React Hook Form. Call it once per control, outside your components. */
export function connectField<TControlProps extends FieldControl>(
  Control: ComponentType<TControlProps>,
  layout?: FieldLayout
): ReactHookFormField<TControlProps> {
  function ConnectedField({
    form,
    name,
    rules,
    defaultValue,
    shouldUnregister,
    required,
    disabled,
    label,
    hint,
    fieldProps,
    ...props
  }: AnyReactHookFormOptions) {
    const { field, fieldState, formState } = useController({
      control: form.control,
      name,
      defaultValue,
      shouldUnregister,
      rules: { ...rules, required: required === true ? undefined : required }
    })

    const { invalid: isInvalid, error } = fieldState
    const { isSubmitted } = formState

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
          value: field.value,
          onChange(value) {
            field.onChange(value)

            // Before a submit, an error from leaving the field can stay until focus leaves it again. After one, the
            // form's own reValidateMode decides.
            if (isInvalid && !isSubmitted) {
              void form.trigger(field.name)
            }
          },
          onBlur: field.onBlur,
          ref: field.ref,
          // Giving this to `useController` would leave the value out of the submitted data.
          disabled: disabled || Boolean(field.disabled),
          isInvalid,
          error: error?.message
        }}
      />
    )
  }

  // SAFETY: ReactHookFormField describes this same component, with names and values checked against the app's form.
  return ConnectedField as ReactHookFormField<TControlProps>
}
