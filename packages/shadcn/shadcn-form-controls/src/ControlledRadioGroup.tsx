import { RadioGroup } from "@buildkitgg/shadcn/radio-group"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"
import { useGroupFocus } from "./useGroupFocus.js"
import { useItemAttributes } from "./useItemAttributes.js"

export type ControlledRadioGroupProps = Omit<
  ComponentProps<typeof RadioGroup>,
  "defaultValue" | "onChange" | "onValueChange" | "value"
> &
  ControlledValue<string>

const itemSelector = "[role='radio']"

/** shadcn's `RadioGroup`, for one item's value. A form can focus it, and `onBlur` runs once focus leaves it. */
export function ControlledRadioGroup({ value, onChange, ref, onBlur, onFocus, ...props }: ControlledRadioGroupProps) {
  const { ref: groupRef, ...groupEvents } = useGroupFocus({ ref, itemSelector, onBlur, onFocus })

  useItemAttributes(groupRef, itemSelector, { "aria-invalid": props["aria-invalid"] })

  return (
    <RadioGroup
      {...props}
      {...groupEvents}
      ref={groupRef}
      value={value ?? null}
      onValueChange={(chosen: string) => onChange(chosen)}
    />
  )
}
