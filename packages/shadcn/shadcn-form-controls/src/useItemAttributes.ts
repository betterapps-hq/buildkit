import { useLayoutEffect, type RefObject } from "react"

type ItemAttributes = { [name: `aria-${string}`]: string | boolean | undefined }

/**
 * Copies attributes from a group to the items inside it. shadcn leaves them on the group, but a slider's thumb is what
 * screen readers announce, and radio buttons and toggles each turn red by their own `aria-invalid`.
 */
export function useItemAttributes(
  groupRef: RefObject<HTMLElement | null>,
  itemSelector: string,
  attributes: ItemAttributes
) {
  // Runs after every render, so items added later get them too.
  useLayoutEffect(() => {
    for (const item of groupRef.current?.querySelectorAll(itemSelector) ?? []) {
      for (const [name, value] of Object.entries(attributes)) {
        if (value === undefined) {
          item.removeAttribute(name)
        } else {
          item.setAttribute(name, String(value))
        }
      }
    }
  })
}
