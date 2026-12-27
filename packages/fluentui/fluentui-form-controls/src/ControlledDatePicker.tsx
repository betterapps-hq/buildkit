import { DatePicker } from "@fluentui/react-datepicker-compat"
import { useRef, type ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

export type ControlledDatePickerProps = Omit<
  ComponentProps<typeof DatePicker>,
  "defaultValue" | "onBlur" | "onChange" | "onSelectDate" | "value"
> &
  ControlledValue<Date> & {
    /** Runs when focus leaves the control or its calendar closes, but not when the calendar opens. */
    onBlur?: () => void
  }

/** Fluent's `DatePicker`. An empty required one doesn't show its error while someone is choosing. */
export function ControlledDatePicker({ value, onChange, onBlur, onOpenChange, ...props }: ControlledDatePickerProps) {
  const isOpen = useRef(false)

  function reportBlur() {
    // Fluent hands over a chosen or typed date just after it closes or loses focus, and a form has to check that one.
    queueMicrotask(() => onBlur?.())
  }

  return (
    <DatePicker
      {...props}
      value={value ?? null}
      onSelectDate={(date) => onChange(date ?? null)}
      onBlur={(event) => {
        if (event.currentTarget.getAttribute("aria-expanded") !== "true") {
          reportBlur()
        }
      }}
      onOpenChange={(isOpening) => {
        // Fluent reports a close twice.
        if (isOpen.current && !isOpening) {
          reportBlur()
        }

        isOpen.current = isOpening
        onOpenChange?.(isOpening)
      }}
    />
  )
}
