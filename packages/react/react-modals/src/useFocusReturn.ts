"use client"

import type { ModalEntry, ModalStore } from "@buildkitgg/modal-core"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

/** The newest open modal's key, or 0 for the page. Keys count up from 1. */
function getTopKey(entries: readonly ModalEntry<unknown>[]): number {
  return Math.max(0, ...entries.flatMap((entry) => (entry.status === "open" ? [entry.key] : [])))
}

function isFocusLost(): boolean {
  return document.activeElement === null || document.activeElement === document.body
}

/** Whether focus can come back here. UI libraries trap focus with elements they hide from screen readers. */
function isPlace(target: EventTarget | null): target is HTMLElement {
  return target instanceof HTMLElement && target !== document.body && target.getAttribute("aria-hidden") !== "true"
}

/** Starts from the place that has focus before any modal renders, so it's on the page. */
function createPlaces(): Map<HTMLElement, number> {
  const places = new Map<HTMLElement, number>()

  if (typeof document !== "undefined" && isPlace(document.activeElement)) {
    places.set(document.activeElement, 0)
  }

  return places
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
  const [places] = useState(createPlaces)
  const rendered = useRef(entries)

  useLayoutEffect(() => {
    function remember(target: EventTarget | null) {
      for (const place of places.keys()) {
        if (!place.isConnected) {
          places.delete(place)
        }
      }

      if (isPlace(target)) {
        places.delete(target)
        places.set(target, getTopKey(store.getSnapshot()))
      }
    }

    function onFocusIn(event: FocusEvent) {
      remember(event.target)
    }

    // A modal that was already open can take focus as it mounts, before this listens.
    if (isPlace(document.activeElement) && !places.has(document.activeElement)) {
      remember(document.activeElement)
    }

    document.addEventListener("focusin", onFocusIn, true)

    return () => document.removeEventListener("focusin", onFocusIn, true)
  }, [places, store])

  useEffect(() => {
    const hasRemovedEntry = rendered.current.some(({ key }) => entries.every((entry) => entry.key !== key))
    rendered.current = entries

    if (!hasRemovedEntry) {
      return
    }

    const topKey = getTopKey(entries)

    for (const [place, key] of Array.from(places).reverse()) {
      if (!isFocusLost()) {
        return
      }

      // Anything older is behind a modal that's still open.
      if (key >= topKey) {
        // A place that's gone, disabled or hidden doesn't take focus, so the next one is tried.
        place.focus({ preventScroll: true })
      }
    }
  }, [entries, places])
}
