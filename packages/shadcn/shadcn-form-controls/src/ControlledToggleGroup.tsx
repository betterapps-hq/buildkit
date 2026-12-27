import { ToggleGroup } from "@buildkitgg/shadcn/toggle-group"
import type { ComponentProps } from "react"
import type { FormFieldControlProps } from "./FormField.js"
import type { ControlledValue, ControlledValues } from "./types.js"
import { useGroupFocus } from "./useGroupFocus.js"

type ControlledToggleGroupValue =
  | ({ multiple?: false } & ControlledValue<string>)
  | ({ multiple: true } & ControlledValues)

export type ControlledToggleGroupProps = Omit<
  ComponentProps<typeof ToggleGroup>,
  "aria-required" | "defaultValue" | "multiple" | "onChange" | "onValueChange" | "value"
> &
  Partial<Pick<FormFieldControlProps, "aria-required">> &
  ControlledToggleGroupValue

/**
 * shadcn's `ToggleGroup`, for one item's value, or a list of them with `multiple`. A form can focus it, and `onBlur` runs
 * once focus leaves it.
 */
export function ControlledToggleGroup({
  // A group of buttons can't be required, so passing this on would be an accessibility error.
  "aria-required": _,
  ref,
  onBlur,
  onFocus,
  ...props
}: ControlledToggleGroupProps) {
  const focusProps = useGroupFocus({ ref, itemSelector: "[data-slot='toggle-group-item']", onBlur, onFocus })

  // shadcn disables the buttons, but doesn't tell screen readers that the group is disabled.
  const groupProps = { ...focusProps, "aria-disabled": props.disabled || undefined }

  if (props.multiple) {
    const { value, onChange, ...groupOptions } = props

    return (
      <ToggleGroup
        {...groupOptions}
        {...groupProps}
        value={value ?? []}
        onValueChange={(chosen: string[]) => onChange(chosen)}
      />
    )
  }

  const { value, onChange, ...groupOptions } = props

  return (
    <ToggleGroup
      {...groupOptions}
      {...groupProps}
      value={value ? [value] : []}
      onValueChange={([chosen]: string[]) => onChange(chosen ?? null)}
    />
  )
}
