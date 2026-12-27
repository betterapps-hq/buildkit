import { Checkbox } from "@buildkitgg/shadcn/checkbox"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

export type ControlledCheckboxProps = Omit<
  ComponentProps<typeof Checkbox>,
  "checked" | "defaultChecked" | "onChange" | "onCheckedChange" | "value"
> &
  ControlledValue<boolean, never>

/** shadcn's `Checkbox`, for true or false. */
export function ControlledCheckbox({ value, onChange, ...props }: ControlledCheckboxProps) {
  return <Checkbox {...props} checked={value ?? false} onCheckedChange={(checked: boolean) => onChange(checked)} />
}
