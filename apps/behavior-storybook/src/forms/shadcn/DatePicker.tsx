import type { FormFieldControlProps } from "@buildkitgg/shadcn-form-controls"
import { Button } from "@buildkitgg/shadcn/button"
import { Calendar } from "@buildkitgg/shadcn/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@buildkitgg/shadcn/popover"
import { useState, type Ref } from "react"
import { dateFormat } from "./exampleFields.js"
import { onBlurUnlessOpen } from "./onBlurUnlessOpen.js"

type DatePickerProps = {
  control: FormFieldControlProps
  value: Date | null | undefined
  onChange: (date: Date | null) => void
  onBlur: () => void
  disabled: boolean
  ref?: Ref<HTMLButtonElement>
}

/** shadcn's date picker: a button that opens a calendar. */
export function DatePicker({ control, value, onChange, onBlur, disabled, ref }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Popover
      open={isOpen}
      onOpenChange={(isOpening) => {
        setIsOpen(isOpening)

        if (!isOpening) {
          onBlur()
        }
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            ref={ref}
            variant="outline"
            id={control.id}
            // Reads out the chosen date after the label. A button can't be required, so aria-required stays off.
            aria-labelledby={`${control["aria-labelledby"]} ${control.id}`}
            aria-describedby={control["aria-describedby"]}
            aria-invalid={control["aria-invalid"]}
            onBlur={onBlurUnlessOpen(onBlur)}
          />
        }
      >
        {value ? dateFormat.format(value) : "Choose a date"}
      </PopoverTrigger>
      <PopoverContent aria-label="Choose a date">
        <Calendar
          mode="single"
          selected={value ?? undefined}
          defaultMonth={value ?? new Date(2026, 0, 1)}
          onSelect={(date) => {
            onChange(date ?? null)
            setIsOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
