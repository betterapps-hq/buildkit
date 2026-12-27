import type { FocusEvent } from "react"

/** Whether a blur moved focus out of the element the handler is on, rather than between two parts inside it. */
export function hasLeft(event: FocusEvent<HTMLElement>): boolean {
  return !event.currentTarget.contains(event.relatedTarget)
}
