import { ChipsCombobox, type ChipsComboboxProps } from "./ChipsCombobox.js"
import { SingleCombobox, type SingleComboboxProps } from "./SingleCombobox.js"

export type ControlledComboboxProps = SingleComboboxProps | ChipsComboboxProps

/**
 * shadcn's `Combobox`, for one item's value, or a list of them with `multiple`. Its buttons have names for screen
 * readers.
 */
export function ControlledCombobox(props: ControlledComboboxProps) {
  return props.multiple ? <ChipsCombobox {...props} /> : <SingleCombobox {...props} />
}
