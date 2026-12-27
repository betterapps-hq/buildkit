import { RadioGroup } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import { getRadioFocusProps } from "./getRadioFocusProps.js"
import type { ControlledValue } from "./types.js"

export type ControlledRadioGroupProps = Omit<ComponentProps<typeof RadioGroup>, "defaultValue" | "onChange" | "value"> &
  ControlledValue<string>

/** Fluent's `RadioGroup`, for one radio button's value. A form can focus it, and `onBlur` runs once focus leaves it. */
export function ControlledRadioGroup({ value, onChange, onBlur, onFocus, ...props }: ControlledRadioGroupProps) {
  return (
    <RadioGroup
      {...props}
      {...getRadioFocusProps({ onBlur, onFocus })}
      value={value ?? ""}
      onChange={(_, data) => onChange(data.value)}
    />
  )
}
