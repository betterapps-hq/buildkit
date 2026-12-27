import { Combobox, ComboboxInput, ComboboxTrigger } from "@buildkitgg/shadcn/combobox"
import { InputGroupAddon, InputGroupButton } from "@buildkitgg/shadcn/input-group"
import type { ControlledValue } from "../types.js"
import { ComboboxOptions } from "./ComboboxOptions.js"
import type { ComboboxBaseProps, ComboboxOption } from "./types.js"

export type SingleComboboxProps = ComboboxBaseProps &
  ControlledValue<string> & {
    multiple?: false
    /** Names the arrow button for screen readers. */
    triggerLabel?: string
  }

/** A combobox that holds one value. */
export function SingleCombobox({
  value,
  onChange,
  items,
  name,
  disabled,
  multiple = false,
  emptyMessage = "No matches",
  triggerLabel = "Show options",
  ...props
}: SingleComboboxProps) {
  return (
    <Combobox
      items={items}
      name={name}
      disabled={disabled}
      multiple={multiple}
      value={items.find((item) => item.value === value) ?? null}
      onValueChange={(chosen: ComboboxOption | null) => onChange(chosen?.value ?? null)}
    >
      {/* shadcn's own arrow button can't be given a name, so this one takes its place. */}
      <ComboboxInput {...props} disabled={disabled} showTrigger={false}>
        <InputGroupAddon align="inline-end">
          <ComboboxTrigger
            aria-label={triggerLabel}
            disabled={disabled}
            render={<InputGroupButton size="icon-xs" variant="ghost" />}
          />
        </InputGroupAddon>
      </ComboboxInput>
      <ComboboxOptions emptyMessage={emptyMessage} />
    </Combobox>
  )
}
