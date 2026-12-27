import { ToggleGroup, ToggleGroupItem } from "@buildkitgg/shadcn/toggle-group"
import type { ComponentProps, ReactNode } from "react"
import type { FormFieldControlProps } from "./FormField.js"
import type { ControlledValue, ControlledValues } from "./types.js"
import { useGroupFocus } from "./useGroupFocus.js"
import { useItemAttributes } from "./useItemAttributes.js"

/** A button in the group. */
export type ToggleItem = { value: string; label: ReactNode; disabled?: boolean }

type ControlledToggleGroupValue =
  | ({ multiple?: false } & ControlledValue<string>)
  | ({ multiple: true } & ControlledValues)

export type ControlledToggleGroupProps = Omit<
  ComponentProps<typeof ToggleGroup>,
  "aria-required" | "defaultValue" | "multiple" | "onChange" | "onValueChange" | "value"
> &
  Partial<Pick<FormFieldControlProps, "aria-required">> & {
    /** The buttons to show. For icons, or anything else on them, pass shadcn's `ToggleGroupItem` as children instead. */
    items?: readonly ToggleItem[]
  } & ControlledToggleGroupValue

const itemSelector = "[data-slot='toggle-group-item']"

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
  items,
  children,
  ...props
}: ControlledToggleGroupProps) {
  const { ref: groupRef, ...groupEvents } = useGroupFocus({ ref, itemSelector, onBlur, onFocus })

  useItemAttributes(groupRef, itemSelector, { "aria-invalid": props["aria-invalid"] })

  // shadcn disables the buttons, but doesn't tell screen readers that the group is disabled.
  const groupProps = { ...groupEvents, "aria-disabled": props.disabled || undefined }

  const buttons =
    items?.map((item) => (
      <ToggleGroupItem key={item.value} value={item.value} disabled={item.disabled}>
        {item.label}
      </ToggleGroupItem>
    )) ?? children

  if (props.multiple) {
    const { value, onChange, ...groupOptions } = props

    return (
      <ToggleGroup
        {...groupOptions}
        {...groupProps}
        ref={groupRef}
        value={value ?? []}
        onValueChange={(chosen: string[]) => onChange(chosen)}
      >
        {buttons}
      </ToggleGroup>
    )
  }

  const { value, onChange, ...groupOptions } = props

  return (
    <ToggleGroup
      {...groupOptions}
      {...groupProps}
      ref={groupRef}
      value={value ? [value] : []}
      onValueChange={([chosen]: string[]) => onChange(chosen ?? null)}
    >
      {buttons}
    </ToggleGroup>
  )
}
