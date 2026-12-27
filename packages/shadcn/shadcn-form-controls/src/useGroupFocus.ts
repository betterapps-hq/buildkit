import { useImperativeHandle, useLayoutEffect, useRef, type FocusEvent, type FocusEventHandler, type Ref } from "react"

type GroupFocusOptions = {
  ref: Ref<HTMLDivElement> | undefined
  /** Selects the elements in the group that take focus. */
  itemSelector: string
  onBlur: FocusEventHandler<HTMLDivElement> | undefined
  onFocus: FocusEventHandler<HTMLDivElement> | undefined
}

const chosenSelector = "[aria-checked='true'], [aria-pressed='true']"

const disabledSelector = ":disabled, [aria-disabled='true'], [data-disabled]"

/** The item that Tab would reach: the chosen one, or the first that isn't disabled. */
function getFocusableItem(group: HTMLElement, itemSelector: string): HTMLElement | undefined {
  const items = [...group.querySelectorAll<HTMLElement>(itemSelector)].filter((item) => !item.matches(disabledSelector))

  return items.find((item) => item.matches(chosenSelector)) ?? items[0]
}

/**
 * Makes a group take and lose focus as one control. A form focuses the group itself after a failed submit, which would
 * otherwise do nothing, and only needs to know when focus leaves the whole group.
 */
export function useGroupFocus({ ref, itemSelector, onBlur, onFocus }: GroupFocusOptions) {
  const groupRef = useRef<HTMLDivElement>(null)

  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => groupRef.current, [])

  useLayoutEffect(() => {
    const group = groupRef.current

    // Lets code focus the group, without adding a stop for the Tab key. Radix's groups already set their own.
    if (group && !group.hasAttribute("tabindex")) {
      group.tabIndex = -1
    }
  }, [])

  return {
    ref: groupRef,
    onFocus(event: FocusEvent<HTMLDivElement>) {
      if (event.target === event.currentTarget) {
        getFocusableItem(event.currentTarget, itemSelector)?.focus()
      }

      onFocus?.(event)
    },
    onBlur(event: FocusEvent<HTMLDivElement>) {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        onBlur?.(event)
      }
    }
  }
}
