import { useState } from "react"

type ListOpenOptions<TEvent, TData> = {
  hasOptions: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (event: TEvent, data: TData) => void
}

/** Keeps a list closed while it has no options to show. Fluent would open an empty box over whatever is below. */
export function useListOpen<TEvent, TData extends { open: boolean }>({
  hasOptions,
  open,
  defaultOpen = false,
  onOpenChange
}: ListOpenOptions<TEvent, TData>) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return {
    /** Call this when focus leaves. Fluent only closes a list that it knows is open. */
    closeList: () => setIsOpen(false),
    listProps: {
      open: (open ?? isOpen) && hasOptions,
      onOpenChange(event: TEvent, data: TData) {
        setIsOpen(data.open)
        onOpenChange?.(event, data)
      }
    }
  }
}
