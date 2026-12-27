import { Input } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

export type ControlledInputProps = Omit<ComponentProps<typeof Input>, "defaultValue" | "onChange" | "value"> &
  ControlledValue<string, never>

/** Fluent's `Input`, for text. */
export function ControlledInput({ value, onChange, ...props }: ControlledInputProps) {
  return <Input {...props} value={value ?? ""} onChange={(_, data) => onChange(data.value)} />
}
