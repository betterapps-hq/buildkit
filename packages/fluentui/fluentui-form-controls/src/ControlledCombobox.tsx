import { Combobox, Option } from "@fluentui/react-components"
import { useState, type ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

/** A choice in the list, named as on Fluent's `Option`. */
export type ComboboxOption = { value: string; text: string; disabled?: boolean }

export type ControlledComboboxProps = Omit<
  ComponentProps<typeof Combobox>,
  | "children"
  | "defaultSelectedOptions"
  | "defaultValue"
  | "freeform"
  | "multiselect"
  | "onChange"
  | "onOptionSelect"
  | "selectedOptions"
  | "value"
> &
  ControlledValue<string> & { options: readonly ComboboxOption[] }

/**
 * Fluent's `Combobox`, for one option's value. Typing filters the options. The text follows the value, so it's right
 * after a form resets.
 */
export function ControlledCombobox({ value, onChange, options, onBlur, ...props }: ControlledComboboxProps) {
  const [typedText, setTypedText] = useState<string>()
  const selected = options.find((option) => option.value === value)
  const query = typedText?.trim().toLowerCase() ?? ""
  const matches = options.filter((option) => option.text.toLowerCase().includes(query))

  return (
    <Combobox
      {...props}
      value={typedText ?? selected?.text ?? ""}
      selectedOptions={selected ? [selected.value] : []}
      onBlur={(event) => {
        setTypedText(undefined)
        onBlur?.(event)
      }}
      onChange={(event) => setTypedText(event.target.value)}
      onOptionSelect={(event, data) => {
        onChange(data.optionValue ?? null)

        // Fluent also reports typing over the chosen option, as a change that clears it. Keep what was typed.
        if (event.type !== "change") {
          setTypedText(undefined)
        }
      }}
    >
      {matches.map((option) => (
        <Option key={option.value} value={option.value} disabled={option.disabled}>
          {option.text}
        </Option>
      ))}
    </Combobox>
  )
}
