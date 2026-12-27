import { Slider } from "@buildkitgg/shadcn/slider"
import { useLayoutEffect, type ComponentProps } from "react"
import type { FormFieldControlProps } from "./FormField.js"
import { useGroupFocus } from "./useGroupFocus.js"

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
  const { "aria-labelledby": labelId, "aria-describedby": messageIds, "aria-invalid": isInvalid } = props
  const isDisabled = props.disabled || undefined

  // shadcn's Slider keeps these on the group around the thumb, where screen readers don't look for them.
  useLayoutEffect(() => {
    const thumb = groupRef.current?.querySelector(thumbSelector)

    const links = {
      "aria-labelledby": labelId,
      "aria-describedby": messageIds,
      "aria-invalid": isInvalid,
      "aria-disabled": isDisabled
    }

    for (const [name, link] of Object.entries(links)) {
      if (link === undefined) {
        thumb?.removeAttribute(name)
      } else {
        thumb?.setAttribute(name, String(link))
      }
    }
  }, [groupRef, labelId, messageIds, isInvalid, isDisabled])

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
