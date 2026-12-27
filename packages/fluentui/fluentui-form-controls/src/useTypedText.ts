import { useState } from "react"

/** What a value is compared by, so a new `Date` for the same time isn't a change. */
type ValueKey = string | number | null

/**
 * Text that's typed but not yet the value. It's dropped when the form sets a different value. Report the control's own
 * changes through `setKnownValue`, so they aren't taken for the form's.
 */
export function useTypedText(value: ValueKey) {
  const [typedText, setTypedText] = useState<string>()
  const [knownValue, setKnownValue] = useState(value)

  // Set while rendering, so the outdated text is never shown.
  if (!Object.is(value, knownValue)) {
    setKnownValue(value)
    setTypedText(undefined)
  }

  return { typedText, setTypedText, setKnownValue }
}
