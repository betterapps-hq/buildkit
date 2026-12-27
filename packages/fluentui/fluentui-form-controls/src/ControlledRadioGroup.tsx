import { Radio, RadioGroup } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import { getRadioFocusProps } from "./getRadioFocusProps.js"
import type { ControlledValue } from "./types.js"

/** A radio button, named as on Fluent's `Radio`. */
export type RadioOption = { value: string; label: string; disabled?: boolean }

export type ControlledRadioGroupProps = Omit<ComponentProps<typeof RadioGroup>, "defaultValue" | "onChange" | "value"> &
  ControlledValue<string, never> & {
    /** The radio buttons to show. For more than a label on each, pass Fluent's `Radio` as children instead. */
    options?: readonly RadioOption[]
  }

/** Fluent's `RadioGroup`, for one radio button's value. A form can focus it, and `onBlur` runs once focus leaves it. */
export function ControlledRadioGroup({
  value,
  onChange,
  options,
  children,
  disabled,
  onBlur,
  onFocus,
  ...props
}: ControlledRadioGroupProps) {
  return (
    <RadioGroup
      {...props}
      {...getRadioFocusProps({ onBlur, onFocus })}
      disabled={disabled}
      value={value ?? ""}
      onChange={(_, data) => onChange(data.value)}
    >
      {options?.map((option) => (
        // A radio button's own `disabled` replaces the group's, even when it's undefined.
        <Radio key={option.value} {...option} disabled={disabled || option.disabled} />
      )) ?? children}
    </RadioGroup>
  )
}
