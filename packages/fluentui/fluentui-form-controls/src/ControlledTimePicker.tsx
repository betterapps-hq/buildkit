import { formatDateToTimeString, TimePicker } from "@fluentui/react-timepicker-compat"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"
import { useTypedText } from "./useTypedText.js"

export type ControlledTimePickerProps = Omit<
  ComponentProps<typeof TimePicker>,
  "defaultSelectedTime" | "defaultValue" | "onChange" | "selectedTime" | "value"
> &
  ControlledValue<Date>

/** Fluent's `TimePicker`, for a date with the chosen time. It shows the time it starts with, and can be cleared. */
export function ControlledTimePicker({
  value,
  onChange,
  freeform,
  hourCycle,
  showSeconds,
  formatDateToTimeString: formatTime = (time) => formatDateToTimeString(time, { hourCycle, showSeconds }),
  onBlur,
  onTimeChange,
  ...props
}: ControlledTimePickerProps) {
  const { typedText, setTypedText, setKnownValue } = useTypedText(value?.getTime() ?? null)

  return (
    <TimePicker
      {...props}
      freeform={freeform}
      hourCycle={hourCycle}
      showSeconds={showSeconds}
      formatDateToTimeString={formatTime}
      // Fluent shows a chosen time only once its list has been open, so the text comes from here.
      value={typedText ?? (value ? formatTime(value) : "")}
      selectedTime={value ?? null}
      onBlur={(event) => {
        if (!freeform) {
          setTypedText(undefined)
        }

        onBlur?.(event)
      }}
      onChange={(event) => setTypedText(event.target.value)}
      onTimeChange={(event, data) => {
        setKnownValue(data.selectedTime?.getTime() ?? null)
        onChange(data.selectedTime)

        // Keep text that's still being typed, and text that isn't a time so it can be corrected.
        if (event.type !== "change") {
          setTypedText(data.errorType ? data.selectedTimeText : undefined)
        }

        onTimeChange?.(event, data)
      }}
    />
  )
}
