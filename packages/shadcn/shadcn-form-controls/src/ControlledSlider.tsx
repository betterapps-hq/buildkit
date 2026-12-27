import { Slider } from "@buildkitgg/shadcn/slider"
import type { ComponentProps } from "react"
import type { FormFieldControlProps } from "./FormField.js"
import { useGroupFocus } from "./useGroupFocus.js"
import { useItemAttributes } from "./useItemAttributes.js"

export type ControlledSliderProps = Omit<
  ComponentProps<typeof Slider>,
  "aria-required" | "defaultValue" | "onChange" | "onValueChange" | "value"
> &
  Partial<Pick<FormFieldControlProps, "aria-required">> & {
    /** Null or undefined shows `min`, without changing the form's value. */
    value: number | null | undefined
    onChange: (value: number) => void
  }

/** What takes focus in a slider: a range input in Base UI, and an element with the role in Radix. */
const thumbSelector = "input[type='range'], [role='slider']"

/** shadcn's `Slider`, for one number. A form can focus it, and its thumb gets the field's label, hint, and error. */
export function ControlledSlider({
  // A slider always has a value, so it can't be required, and passing this on would be an accessibility error.
  "aria-required": _,
  value,
  onChange,
  min = 0,
  ref,
  onBlur,
  onFocus,
  ...props
}: ControlledSliderProps) {
  const { ref: groupRef, ...groupEvents } = useGroupFocus({ ref, itemSelector: thumbSelector, onBlur, onFocus })
  const isDisabled = props.disabled || undefined

  useItemAttributes(groupRef, thumbSelector, {
    "aria-labelledby": props["aria-labelledby"],
    "aria-describedby": props["aria-describedby"],
    "aria-invalid": props["aria-invalid"],
    "aria-disabled": isDisabled
  })

  return (
    <Slider
      {...props}
      {...groupEvents}
      ref={groupRef}
      aria-disabled={isDisabled}
      min={min}
      // A plain number would give the slider two thumbs.
      value={[value ?? min]}
      onValueChange={(chosen: number | readonly number[]) => onChange([chosen].flat()[0] ?? min)}
    />
  )
}
