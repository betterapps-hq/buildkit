import { NativeSelect, NativeSelectOption } from "@buildkitgg/shadcn/native-select"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

/** A choice in the browser's own list. */
export type NativeSelectItem = { value: string; label: string; disabled?: boolean }

export type ControlledNativeSelectProps = Omit<
  ComponentProps<typeof NativeSelect>,
  "defaultValue" | "multiple" | "onChange" | "value"
> &
  ControlledValue<string, never> & {
    /** The choices. To group them, pass shadcn's `NativeSelectOptGroup` and `NativeSelectOption` as children instead. */
    items?: readonly NativeSelectItem[]
    /** Shows until something is chosen. It's the list's first choice, so choosing it again empties the field. */
    placeholder?: string
  }

/** shadcn's `NativeSelect`, for one item's value, or an empty string while nothing is chosen. */
export function ControlledNativeSelect({
  value,
  onChange,
  items,
  placeholder = "",
  children,
  ...props
}: ControlledNativeSelectProps) {
  return (
    <NativeSelect {...props} value={value ?? ""} onChange={(event) => onChange(event.target.value)}>
      {/* Without this, the browser shows the first item as chosen while the form's value is still empty. */}
      <NativeSelectOption value="">{placeholder}</NativeSelectOption>
      {items?.map((item) => (
        <NativeSelectOption key={item.value} value={item.value} disabled={item.disabled}>
          {item.label}
        </NativeSelectOption>
      )) ?? children}
    </NativeSelect>
  )
}
