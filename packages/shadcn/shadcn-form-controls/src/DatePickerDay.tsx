import { CalendarDayButton } from "@buildkitgg/shadcn/calendar"
import { useEffect, useRef, type ComponentProps } from "react"

/** shadcn's day button, which on Base UI doesn't take focus when the arrow keys move to its day. */
export function DatePickerDay(props: ComponentProps<typeof CalendarDayButton>) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const isFocusedDay = props.modifiers.focused

  useEffect(() => {
    if (isFocusedDay) {
      buttonRef.current?.focus()
    }
  }, [isFocusedDay])

  // The calendar's types leave out `ref`, but the button gets it with the other props.
  const buttonProps = { ...props, ref: buttonRef }

  return <CalendarDayButton {...buttonProps} />
}
