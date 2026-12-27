import { ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList } from "@buildkitgg/shadcn/combobox"
import type { ComponentProps, ReactNode } from "react"
import type { ComboboxOption } from "./types.js"

type ComboboxOptionsProps = Pick<ComponentProps<typeof ComboboxContent>, "anchor"> & {
  emptyMessage: ReactNode
}

/** The list of choices, which filters as someone types. */
export function ComboboxOptions({ anchor, emptyMessage }: ComboboxOptionsProps) {
  return (
    <ComboboxContent anchor={anchor}>
      <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
      <ComboboxList>
        {(item: ComboboxOption) => (
          <ComboboxItem key={item.value} value={item} disabled={item.disabled}>
            {item.label}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxContent>
  )
}
