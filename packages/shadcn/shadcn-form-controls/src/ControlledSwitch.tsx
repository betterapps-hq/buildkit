import { Switch } from "@buildkitgg/shadcn/switch"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

export type ControlledSwitchProps = Omit<
  ComponentProps<typeof Switch>,
  "checked" | "defaultChecked" | "onChange" | "onCheckedChange" | "value"
> &
  ControlledValue<boolean, never>

/** shadcn's `Switch`, for true or false. */
export function ControlledSwitch({ value, onChange, ...props }: ControlledSwitchProps) {
  return <Switch {...props} checked={value ?? false} onCheckedChange={(checked: boolean) => onChange(checked)} />
}
