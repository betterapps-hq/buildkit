import { Checkbox } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

export type ControlledCheckboxProps = Omit<
  ComponentProps<typeof Checkbox>,
  "checked" | "defaultChecked" | "defaultValue" | "onChange" | "value"
> &
  ControlledValue<boolean, never>

/** Fluent's `Checkbox`, for true or false. */
export function ControlledCheckbox({ value, onChange, ...props }: ControlledCheckboxProps) {
  return <Checkbox {...props} checked={value ?? false} onChange={(_, data) => onChange(data.checked === true)} />
}
