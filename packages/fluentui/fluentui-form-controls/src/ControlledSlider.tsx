import { Slider } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import type { ControlledValue } from "./types.js"

export type ControlledSliderProps = Omit<ComponentProps<typeof Slider>, "defaultValue" | "onChange" | "value"> &
  ControlledValue<number, never>

/** Fluent's `Slider`, for a number. It rests at `min` while there's no value. */
export function ControlledSlider({ value, onChange, min = 0, ...props }: ControlledSliderProps) {
  return <Slider {...props} min={min} value={value ?? min} onChange={(_, data) => onChange(data.value)} />
}
