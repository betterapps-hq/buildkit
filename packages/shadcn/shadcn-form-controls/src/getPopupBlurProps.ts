import type { FocusEvent } from "react"

/**
 * Treats a button and the popup it opens as one control. Opening the popup moves focus into it, and a form that took that
 * as a blur would show an empty required field's error before anyone could choose.
 */
export function getPopupBlurProps(onBlur: (() => void) | undefined) {
  return {
    /** For the button. */
    onBlur(event: FocusEvent<HTMLElement>) {
      if (event.currentTarget.getAttribute("aria-expanded") !== "true") {
        onBlur?.()
      }
    },
    /** For the popup. Closing it is the first time an error can be useful. */
    onOpenChange(isOpen: boolean) {
      if (!isOpen) {
        onBlur?.()
      }
    }
  }
}
