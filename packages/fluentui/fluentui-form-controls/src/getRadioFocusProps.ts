import type { FocusEvent, FocusEventHandler } from "react"
import { hasLeft } from "./hasLeft.js"

type FocusHandlers = {
  onBlur?: FocusEventHandler<HTMLDivElement>
  onFocus?: FocusEventHandler<HTMLDivElement>
}

/** The radio button that Tab would reach: the chosen one, or the first that isn't disabled. */
function getFocusableRadio(group: HTMLElement): HTMLElement | null {
  return (
    group.querySelector<HTMLElement>("input:checked:not(:disabled)") ??
    group.querySelector<HTMLElement>("input:not(:disabled)")
  )
}

/**
 * Makes a group of radio buttons take and lose focus as one control. A form focuses the group itself after a failed
 * submit, which would otherwise do nothing, and only needs to know when focus leaves the whole group.
 */
export function getRadioFocusProps({ onBlur, onFocus }: FocusHandlers) {
  return {
    // Lets code focus the group, without adding a stop for the Tab key.
    tabIndex: -1,
    onFocus(event: FocusEvent<HTMLDivElement>) {
      if (event.target === event.currentTarget) {
        getFocusableRadio(event.currentTarget)?.focus()
      }

      onFocus?.(event)
    },
    onBlur(event: FocusEvent<HTMLDivElement>) {
      if (hasLeft(event)) {
        onBlur?.(event)
      }
    }
  }
}
