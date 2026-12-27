import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  useComboboxAnchor
} from "@buildkitgg/shadcn/combobox"
import type { ControlledValues } from "../types.js"
import { ComboboxOptions } from "./ComboboxOptions.js"
import type { ComboboxBaseProps, ComboboxOption } from "./types.js"

export type ChipsComboboxProps = ComboboxBaseProps &
  ControlledValues & {
    multiple: true
    /** Names the button that removes a value, for screen readers. */
    getRemoveLabel?: (label: string) => string
  }

/** A combobox that holds several values, each shown as a chip. */
export function ChipsCombobox({
  value,
  onChange,
  items,
  name,
  disabled,
  multiple,
  className,
  emptyMessage = "No matches",
  getRemoveLabel = (label) => `Remove ${label}`,
  ...props
}: ChipsComboboxProps) {
  const anchor = useComboboxAnchor()

  // A value that isn't in the list still gets a chip, so the next change doesn't drop it unseen.
  const chosenItems = (value ?? []).map(
    (chosen) => items.find((item) => item.value === chosen) ?? { value: chosen, label: chosen }
  )

  return (
    <Combobox
      items={items}
      name={name}
      disabled={disabled}
      multiple={multiple}
      value={chosenItems}
      onValueChange={(chosen: ComboboxOption[]) => onChange(chosen.map((item) => item.value))}
    >
      <ComboboxChips ref={anchor} className={className}>
        {chosenItems.map((item) => (
          <ComboboxChip
            key={item.value}
            // shadcn's chip doesn't pass anything to its remove button, so this names it once it's on the page.
            ref={(chip) => {
              chip?.querySelector("button")?.setAttribute("aria-label", getRemoveLabel(item.label))
            }}
          >
            {item.label}
          </ComboboxChip>
        ))}
        <ComboboxChipsInput {...props} disabled={disabled} />
      </ComboboxChips>
      <ComboboxOptions anchor={anchor} emptyMessage={emptyMessage} />
    </Combobox>
  )
}
