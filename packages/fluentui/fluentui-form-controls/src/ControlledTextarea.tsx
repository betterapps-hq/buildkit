import { Textarea } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

export type ControlledTextareaProps = Omit<ComponentProps<typeof Textarea>, "defaultValue" | "onChange" | "value"> &
  ControlledValue<string, never>

/** Fluent's `Textarea`, for text over several lines. */
export function ControlledTextarea({ value, onChange, ...props }: ControlledTextareaProps) {
  return <Textarea {...props} value={value ?? ""} onChange={(_, data) => onChange(data.value)} />
}
