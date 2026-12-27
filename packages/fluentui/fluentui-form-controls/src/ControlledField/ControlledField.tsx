import { Field, mergeClasses, useMergedRefs } from "@fluentui/react-components"
import type { ComponentType, Ref } from "react"
import type { ControlValue, FieldBinding, FieldControlProps, FieldOptions } from "../types.js"
import { useControlledFieldStyles } from "./ControlledField.styles.js"

/** What a field needs from a control. Every control in this package fits. */
export type FieldControl = {
  name?: string
  disabled?: boolean
  // oxlint-disable-next-line typescript/no-explicit-any -- Each control has its own kind of value.
  onChange: (value: any) => void
  // oxlint-disable-next-line typescript/no-explicit-any -- Some controls pass an event and some don't.
  onBlur?: (event: any) => void
}

export type ControlledFieldProps<TControlProps extends FieldControl> = Omit<FieldOptions, "disabled"> &
  FieldControlProps<TControlProps> & {
    /** The control to show, such as `ControlledCombobox`. */
    control: ComponentType<TControlProps>
    field: FieldBinding<ControlValue<TControlProps>>
    /** For a control that shows its own label beside it, as a checkbox does. */
    isLabelBeside?: boolean
  }

type OwnHandlers = Pick<FieldControl, "onBlur"> & {
  onChange?: FieldControl["onChange"]
  ref?: Ref<HTMLElement>
}

/**
 * A control in Fluent's `Field`, with its label, required mark, hint, and error. The form library's side comes from
 * `field`, so a field package only has to describe that.
 */
export function ControlledField<TControlProps extends FieldControl>({
  control: Control,
  field,
  label,
  hint,
  required,
  fieldProps,
  isLabelBeside = false,
  ...props
}: ControlledFieldProps<TControlProps>) {
  const classes = useControlledFieldStyles()
  // SAFETY: FieldControlProps keeps these from TControlProps, and FieldControl describes them there.
  const { onChange, onBlur, ref, ...controlProps } = props as OwnHandlers & typeof props
  const controlRef = useMergedRefs(ref, field.ref)

  const boundProps = {
    ...controlProps,
    ...(isLabelBeside ? { label } : undefined),
    name: field.name,
    value: field.value,
    disabled: field.disabled,
    ref: controlRef,
    onChange(value: ControlValue<TControlProps>) {
      field.onChange(value)
      onChange?.(value)
    },
    onBlur(event: Parameters<NonNullable<FieldControl["onBlur"]>>[0]) {
      field.onBlur()
      onBlur?.(event)
    }
  }

  // SAFETY: FieldControlProps requires everything in TControlProps that isn't set above.
  const allProps = boundProps as TControlProps & typeof boundProps

  return (
    <Field
      {...fieldProps}
      className={mergeClasses(isLabelBeside && classes.labelBeside, fieldProps?.className)}
      label={isLabelBeside ? undefined : label}
      hint={hint}
      required={Boolean(required)}
      validationMessage={field.isInvalid ? field.error : fieldProps?.validationMessage}
      validationState={field.isInvalid ? "error" : fieldProps?.validationState}
    >
      <Control {...allProps} />
    </Field>
  )
}
