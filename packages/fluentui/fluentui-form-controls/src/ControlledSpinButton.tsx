import { SpinButton } from "@fluentui/react-components"
import type { ComponentProps, FocusEventHandler } from "react"
import { hasLeft } from "./hasLeft.js"
import type { ControlledValue } from "./types.js"

export type ControlledSpinButtonProps = Omit<
  ComponentProps<typeof SpinButton>,
  "defaultValue" | "displayValue" | "onBlur" | "onChange" | "root" | "value"
> &
  ControlledValue<number> & {
    /** Runs when focus leaves the control, once `onChange` has the typed number. */
    onBlur?: FocusEventHandler<HTMLElement>
  }

/** The number someone typed, or null when the text is empty or isn't a number. */
function parseNumber(text = ""): number | null {
  const value = Number(text)

  return text.trim() && Number.isFinite(value) ? value : null
}

/** Fluent's `SpinButton`, for a number. A typed number is saved before `onBlur` runs, so a form checks the new one. */
export function ControlledSpinButton({ value, onChange, onBlur, ...props }: ControlledSpinButtonProps) {
  return (
    <SpinButton
      {...props}
      value={value ?? null}
      root={{
        // Fluent saves typed text when the input loses focus, but only after the input's own `onBlur`.
        onBlur: (event) => {
          if (hasLeft(event)) {
            onBlur?.(event)
          }
        }
      }}
      // The buttons and arrow keys give a number. Typing gives only the text.
      onChange={(_, data) => onChange(data.value === undefined ? parseNumber(data.displayValue) : data.value)}
    />
  )
}
