import { RadioGroup } from "@buildkitgg/shadcn/radio-group"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"
import { useGroupFocus } from "./useGroupFocus.js"

export type ControlledRadioGroupProps = Omit<
  ComponentProps<typeof RadioGroup>,
  "defaultValue" | "onChange" | "onValueChange" | "value"
> &
  ControlledValue<string>

/** shadcn's `RadioGroup`, for one item's value. A form can focus it, and `onBlur` runs once focus leaves it. */
export function ControlledRadioGroup({ value, onChange, ref, onBlur, onFocus, ...props }: ControlledRadioGroupProps) {
  const groupProps = useGroupFocus({ ref, itemSelector: "[role='radio']", onBlur, onFocus })

  return (
    <RadioGroup {...props} {...groupProps} value={value ?? null} onValueChange={(chosen: string) => onChange(chosen)} />
  )
}
