import type { FocusEvent } from "react"

/**
 * Tells a form that focus left a button, unless it went into the popup the button opened. Otherwise an empty required
 * field would show its error before anyone has had a chance to choose. Report the blur when the popup closes instead.
 */
export function onBlurUnlessOpen(onBlur: () => void) {
  return (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.getAttribute("aria-expanded") !== "true") {
      onBlur()
    }
  }
}
