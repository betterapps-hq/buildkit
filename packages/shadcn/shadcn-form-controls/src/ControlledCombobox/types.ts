import type { ComboboxInput } from "@buildkitgg/shadcn/combobox"
import type { ComponentProps, ReactNode } from "react"

/** A choice in the list. */
export type ComboboxOption = { value: string; label: string; disabled?: boolean }

export type ComboboxBaseProps = Omit<
  ComponentProps<typeof ComboboxInput>,
  "children" | "className" | "defaultValue" | "onChange" | "render" | "showClear" | "showTrigger" | "value"
> & {
  /** Styles the box around the text, chips, and buttons. */
  className?: string
  items: readonly ComboboxOption[]
  /** Shows in the list when nothing matches the typed text. */
  emptyMessage?: ReactNode
}
