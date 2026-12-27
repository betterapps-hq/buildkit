import { useImperativeHandle, useRef, type ComponentType, type ReactNode, type Ref } from "react"
import { FormField } from "./FormField.js"
import type { ControlValue, FieldBinding, FieldControlProps, FieldOptions } from "./types.js"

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
  }

/**
 * The same, with one version for each kind of value a control can hold. A combobox holds one value, or a list of them with
 * `multiple`, and this keeps the two apart.
 */
type PropsForEachValue<TControlProps extends FieldControl> = TControlProps extends unknown
  ? ControlledFieldProps<TControlProps>
  : never

type OwnHandlers = Pick<FieldControl, "onBlur"> & {
  onChange?: FieldControl["onChange"]
  ref?: Ref<HTMLElement>
}

/**
 * A control in a `FormField`, with its label, required mark, hint, and error. The form library's side comes from `field`,
 * so a field package only has to describe that.
 */
export function ControlledField<TControlProps extends FieldControl>(
  props: Pick<ControlledFieldProps<TControlProps>, "control"> & PropsForEachValue<TControlProps>
): ReactNode
export function ControlledField<TControlProps extends FieldControl>(
  props: ControlledFieldProps<TControlProps>
): ReactNode
export function ControlledField<TControlProps extends FieldControl>({
  control: Control,
  field,
  label,
  hint,
  required,
  fieldProps,
  ...props
}: ControlledFieldProps<TControlProps>) {
  // SAFETY: FieldControlProps keeps these from TControlProps, and FieldControl describes them there.
  const { onChange, onBlur, ref, ...controlProps } = props as OwnHandlers & typeof props
  const controlRef = useRef<HTMLElement>(null)

  // Both the form and the app can ask for the element.
  useImperativeHandle<HTMLElement | null, HTMLElement | null>(field.ref, () => controlRef.current, [])
  useImperativeHandle<HTMLElement | null, HTMLElement | null>(ref, () => controlRef.current, [])

  const boundProps = {
    ...controlProps,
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

  // SAFETY: FieldControlProps requires everything in TControlProps that isn't set here or by FormField.
  const allProps = boundProps as TControlProps & typeof boundProps

  return (
    <FormField
      {...fieldProps}
      label={label}
      hint={hint}
      required={Boolean(required)}
      error={field.isInvalid && field.error}
      isInvalid={field.isInvalid}
      data-disabled={field.disabled || undefined}
    >
      {(control) => <Control {...allProps} {...control} />}
    </FormField>
  )
}
