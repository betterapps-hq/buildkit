import { Input } from "@buildkitgg/shadcn/input"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

export type ControlledInputProps = Omit<ComponentProps<typeof Input>, "defaultValue" | "onChange" | "value"> &
  ControlledValue<string, never>

/** shadcn's `Input`, for text. */
export function ControlledInput({ value, onChange, ...props }: ControlledInputProps) {
  return <Input {...props} value={value ?? ""} onChange={(event) => onChange(event.target.value)} />
}
