import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@buildkitgg/shadcn/select"
import type { ComponentProps, ReactNode } from "react"
import { getPopupBlurProps } from "./getPopupBlurProps.js"
import type { ControlledValue } from "./types.js"

/** A choice in the list. One with a null value empties the field. */
export type SelectOption = { value: string | null; label: string; disabled?: boolean }

export type ControlledSelectProps = Omit<
  ComponentProps<typeof SelectTrigger>,
  "children" | "defaultValue" | "onBlur" | "onChange" | "render" | "value"
> &
  ControlledValue<string> & {
    items: readonly SelectOption[]
    /** Shows until something is chosen. */
    placeholder?: ReactNode
    /** Runs when focus leaves the control or its list closes, but not when the list opens. */
    onBlur?: () => void
  }

/** shadcn's `Select`, for one item's value. An empty required one doesn't show its error while someone is choosing. */
export function ControlledSelect({
  value,
  onChange,
  onBlur,
  items,
  name,
  disabled,
  placeholder,
  ...props
}: ControlledSelectProps) {
  const popupBlur = getPopupBlurProps(onBlur)

  return (
    <Select
      items={items}
      name={name}
      disabled={disabled}
      value={value ?? null}
      // Radix reports an item with a null value as an empty string, which isn't one of the items.
      onValueChange={(chosen: string | null) => onChange(items.some((item) => item.value === chosen) ? chosen : null)}
      onOpenChange={popupBlur.onOpenChange}
    >
      <SelectTrigger {...props} disabled={disabled} onBlur={popupBlur.onBlur}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value ?? ""} value={item.value} disabled={item.disabled}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
