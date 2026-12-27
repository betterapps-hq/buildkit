import { buttonVariants } from "@buildkitgg/shadcn/button"
import { Calendar } from "@buildkitgg/shadcn/calendar"
import { cn } from "@buildkitgg/shadcn/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@buildkitgg/shadcn/popover"
import { useId, useState, type ComponentProps, type ReactNode } from "react"
import { DatePickerDay } from "./DatePickerDay.js"
import type { FormFieldControlProps } from "./FormField.js"
import { getPopupBlurProps } from "./getPopupBlurProps.js"
import type { ControlledValue } from "./types.js"

export type ControlledDatePickerProps = Omit<
  ComponentProps<typeof PopoverTrigger>,
  | "aria-labelledby"
  | "aria-required"
  | "children"
  | "className"
  | "defaultValue"
  | "onBlur"
  | "onChange"
  | "render"
  | "style"
  | "value"
> &
  Partial<Pick<FormFieldControlProps, "aria-labelledby" | "aria-required">> &
  Pick<ComponentProps<"button">, "className" | "style"> &
  ControlledValue<Date> & {
    /** Shows until a date is chosen. */
    placeholder?: ReactNode
    /** Writes the chosen date. By default it's the long format of the browser's language. */
    formatDate?: (date: Date) => string
    /** Shows before the date, such as a calendar from your icon library. */
    icon?: ReactNode
    /** Options for shadcn's `Calendar`, such as the dates that can't be chosen. */
    calendarProps?: Omit<ComponentProps<typeof Calendar>, "mode" | "onSelect" | "required" | "selected">
    /** Runs when focus leaves the control or its calendar closes, but not when the calendar opens. */
    onBlur?: () => void
  }

const formatLongDate = (date: Date) => date.toLocaleDateString(undefined, { dateStyle: "long" })

/**
 * shadcn's date picker, which its docs put together from a button, a `Popover`, and a `Calendar`. The button reads out
 * the field's label and the chosen date.
 */
export function ControlledDatePicker({
  // A button can't be required, so passing this on would be an accessibility error.
  "aria-required": isRequired,
  "aria-labelledby": labelId,
  id,
  value,
  onChange,
  onBlur,
  placeholder = "Choose a date",
  formatDate = formatLongDate,
  icon,
  calendarProps,
  className,
  style,
  ...props
}: ControlledDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const fallbackId = useId()
  const buttonId = id ?? fallbackId
  const popupBlur = getPopupBlurProps(onBlur)

  function changeOpen(isOpening: boolean) {
    setIsOpen(isOpening)
    popupBlur.onOpenChange(isOpening)
  }

  return (
    <Popover open={isOpen} onOpenChange={changeOpen}>
      <PopoverTrigger
        {...props}
        id={buttonId}
        aria-labelledby={labelId && `${labelId} ${buttonId}`}
        onBlur={popupBlur.onBlur}
        className={cn(buttonVariants({ variant: "outline" }), className)}
        style={{ justifyContent: "flex-start", fontWeight: "normal", ...style }}
      >
        {icon}
        {value ? formatDate(value) : <span style={{ color: "var(--muted-foreground)" }}>{placeholder}</span>}
      </PopoverTrigger>
      <PopoverContent align="start" aria-labelledby={labelId} style={{ width: "auto", padding: 0 }}>
        <Calendar
          // oxlint-disable-next-line jsx-a11y/no-autofocus -- someone who opened a calendar expects to be on a day in it
          autoFocus
          {...calendarProps}
          components={{ DayButton: DatePickerDay, ...calendarProps?.components }}
          mode="single"
          selected={value ?? undefined}
          defaultMonth={value ?? calendarProps?.defaultMonth}
          onSelect={(date, clickedDate) => {
            // Choosing the same date again empties an optional field, and keeps the date in a required one.
            onChange(date ?? (isRequired ? clickedDate : null))
            changeOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
