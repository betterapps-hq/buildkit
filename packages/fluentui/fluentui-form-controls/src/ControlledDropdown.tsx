import { Dropdown, Option } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

/** A choice in the list, named as on Fluent's `Option`. */
export type DropdownOption = { value: string; text: string; disabled?: boolean }

export type ControlledDropdownProps = Omit<
  ComponentProps<typeof Dropdown>,
  | "children"
  | "defaultSelectedOptions"
  | "defaultValue"
  | "multiselect"
  | "onChange"
  | "onOptionSelect"
  | "selectedOptions"
  | "value"
> &
  ControlledValue<string> & { options: readonly DropdownOption[] }

/** Fluent's `Dropdown`, for one option's value. It shows that option's text. */
export function ControlledDropdown({ value, onChange, options, ...props }: ControlledDropdownProps) {
  const selected = options.find((option) => option.value === value)

  return (
    <Dropdown
      {...props}
      value={selected?.text ?? ""}
      selectedOptions={selected ? [selected.value] : []}
      onOptionSelect={(_, data) => onChange(data.optionValue ?? null)}
    >
      {options.map((option) => (
        <Option key={option.value} value={option.value} disabled={option.disabled}>
          {option.text}
        </Option>
      ))}
    </Dropdown>
  )
}
