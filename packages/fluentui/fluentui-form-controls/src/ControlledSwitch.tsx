import { Switch } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

export type ControlledSwitchProps = Omit<
  ComponentProps<typeof Switch>,
  "checked" | "defaultChecked" | "defaultValue" | "onChange" | "value"
> &
  ControlledValue<boolean, never>

/** Fluent's `Switch`, for true or false. */
export function ControlledSwitch({ value, onChange, ...props }: ControlledSwitchProps) {
  return <Switch {...props} checked={value ?? false} onChange={(_, data) => onChange(data.checked)} />
}
