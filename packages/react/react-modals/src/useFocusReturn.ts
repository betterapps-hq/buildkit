"use client"

import type { ModalEntry, ModalStore } from "@buildkitgg/modal-core"
import { useEffect, useLayoutEffect, useRef } from "react"

/** The newest open modal's key, or 0 for the page. Keys count up from 1. */
function getTopKey(entries: readonly ModalEntry<unknown>[]): number {
  return Math.max(0, ...entries.flatMap((entry) => (entry.status === "open" ? [entry.key] : [])))
}

function isFocusLost(): boolean {
  return document.activeElement === null || document.activeElement === document.body
}

/**
 * Puts focus back when a closing modal loses it. A modal opens from a call, so its UI library can't tell what asked for
 * it, and what asked may be gone: a menu item leaves with its menu. This remembers where focus has been and returns to
 * the latest place that still takes it. Focus that has already moved on stays where it is.
 */
export function useFocusReturn(
  store: Pick<ModalStore<unknown>, "getSnapshot">,
  entries: readonly ModalEntry<unknown>[]
): void {
  /** Each place focus has been, latest last, with the newest modal open at the time. */
  const places = useRef(new Map<HTMLElement, number>())
  const rendered = useRef(entries)

  // A layout effect records the current place before a modal that's already open takes focus.
  useLayoutEffect(() => {
    const visited = places.current

    function remember(target: EventTarget | null) {
      for (const place of visited.keys()) {
        if (!place.isConnected) {
          visited.delete(place)
        }
      }

      // UI libraries trap focus with elements they hide from screen readers.
      if (target instanceof HTMLElement && target !== document.body && target.getAttribute("aria-hidden") !== "true") {
        visited.delete(target)
        visited.set(target, getTopKey(store.getSnapshot()))
      }
    }

    function onFocusIn(event: FocusEvent) {
      remember(event.target)
    }

    remember(document.activeElement)
    document.addEventListener("focusin", onFocusIn, true)

    return () => document.removeEventListener("focusin", onFocusIn, true)
  }, [store])

  useEffect(() => {
    const hasRemovedEntry = rendered.current.some(({ key }) => entries.every((entry) => entry.key !== key))
    rendered.current = entries

    if (!hasRemovedEntry) {
      return
    }

    const topKey = getTopKey(entries)

    for (const [place, key] of Array.from(places.current).reverse()) {
      if (!isFocusLost()) {
        return
      }

      // Anything older is behind a modal that's still open.
      if (key >= topKey) {
        // A place that's gone, disabled or hidden doesn't take focus, so the next one is tried.
        place.focus({ preventScroll: true })
      }
    }
  }, [entries])
}
