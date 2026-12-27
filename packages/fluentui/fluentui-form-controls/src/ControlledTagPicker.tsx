import {
  Tag,
  TagPicker,
  TagPickerControl,
  TagPickerGroup,
  TagPickerInput,
  TagPickerList,
  TagPickerOption,
  useFieldContext_unstable as useFieldContext,
  type TagPickerProps
} from "@fluentui/react-components"
import { useState, type ComponentProps, type FocusEventHandler } from "react"
import { hasLeft } from "./hasLeft.js"
import type { ControlledValue } from "./types.js"
import { useListOpen } from "./useListOpen.js"

/** A choice in the list, named as on Fluent's `TagPickerOption`. */
export type TagOption = { value: string; text: string }

export type ControlledTagPickerProps = Omit<
  TagPickerProps,
  "children" | "defaultSelectedOptions" | "noPopover" | "onOptionSelect" | "selectedOptions"
> &
  Pick<ComponentProps<typeof TagPickerInput>, "aria-label" | "name" | "placeholder" | "ref"> &
  ControlledValue<string[], never> & {
    options: readonly TagOption[]
    /** Runs when focus leaves the control, but not when it moves between the tags and the text box. */
    onBlur?: FocusEventHandler<HTMLElement>
  }

/** Fluent's `TagPicker`, for a list of option values. Typing filters the options that aren't chosen yet. */
export function ControlledTagPicker({
  value,
  onChange,
  options,
  onBlur,
  "aria-label": ariaLabel,
  name,
  placeholder,
  ref,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: ControlledTagPickerProps) {
  const [typedText, setTypedText] = useState("")
  const field = useFieldContext()
  const chosen = value ?? []
  const query = typedText.trim().toLowerCase()

  const matches = options.filter(
    (option) => !chosen.includes(option.value) && option.text.toLowerCase().includes(query)
  )

  const { closeList, listProps } = useListOpen({ hasOptions: matches.length > 0, open, defaultOpen, onOpenChange })

  return (
    <TagPicker
      {...props}
      {...listProps}
      selectedOptions={chosen}
      onOptionSelect={(_, data) => {
        setTypedText("")
        onChange(data.selectedOptions)
      }}
    >
      <TagPickerControl
        onBlur={(event) => {
          if (hasLeft(event)) {
            setTypedText("")
            closeList()
            onBlur?.(event)
          }
        }}
      >
        {/* Fluent leaves the list of tags without a name, so it takes the text box's. */}
        <TagPickerGroup aria-label={ariaLabel} aria-labelledby={ariaLabel ? undefined : field?.labelId}>
          {chosen.map((item) => (
            <Tag key={item} value={item}>
              {options.find((option) => option.value === item)?.text ?? item}
            </Tag>
          ))}
        </TagPickerGroup>
        <TagPickerInput
          aria-label={ariaLabel}
          name={name}
          placeholder={placeholder}
          ref={ref}
          value={typedText}
          onChange={(event) => setTypedText(event.target.value)}
        />
      </TagPickerControl>
      <TagPickerList>
        {matches.map((option) => (
          <TagPickerOption key={option.value} value={option.value}>
            {option.text}
          </TagPickerOption>
        ))}
      </TagPickerList>
    </TagPicker>
  )
}
