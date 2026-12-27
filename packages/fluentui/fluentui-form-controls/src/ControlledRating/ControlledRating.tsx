import { Rating, useFieldControlProps_unstable as useFieldControlProps } from "@fluentui/react-components"
import type { ComponentProps } from "react"
import { getRadioFocusProps } from "../getRadioFocusProps.js"
import type { ControlledValue } from "../types.js"
import { useControlledRatingStyles } from "./ControlledRating.styles.js"

export type ControlledRatingProps = Omit<ComponentProps<typeof Rating>, "defaultValue" | "onChange" | "value"> &
  ControlledValue<number, never> & { disabled?: boolean }

/**
 * Fluent's `Rating`, for a number. It takes its label, hint and error from `Field` as other controls do, and can be
 * disabled. It shows no stars while there's no value.
 */
export function ControlledRating({ value, onChange, onBlur, onFocus, disabled, ...props }: ControlledRatingProps) {
  const classes = useControlledRatingStyles()
  const controlProps = useFieldControlProps(props)

  return (
    <fieldset className={classes.group} disabled={disabled} role="presentation">
      <Rating
        {...controlProps}
        {...getRadioFocusProps({ onBlur, onFocus })}
        value={value ?? 0}
        onChange={(_, data) => {
          if (data.value !== undefined) {
            onChange(data.value)
          }
        }}
      />
    </fieldset>
  )
}
