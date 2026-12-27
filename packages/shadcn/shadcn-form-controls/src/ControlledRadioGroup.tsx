import { Field, FieldLabel } from "@buildkitgg/shadcn/field"
import { RadioGroup, RadioGroupItem } from "@buildkitgg/shadcn/radio-group"
import { useId, type ComponentProps, type ReactNode } from "react"
import type { ControlledValue } from "./types.js"
import { useGroupFocus } from "./useGroupFocus.js"
import { useItemAttributes } from "./useItemAttributes.js"

/** A radio button and the label beside it. */
export type RadioItem = { value: string; label: ReactNode; disabled?: boolean }

export type ControlledRadioGroupProps = Omit<
  ComponentProps<typeof RadioGroup>,
  "defaultValue" | "onChange" | "onValueChange" | "value"
> &
  ControlledValue<string, never> & {
    /** The radio buttons to show. For your own layout, pass shadcn's `RadioGroupItem` as children instead. */
    items?: readonly RadioItem[]
  }

const itemSelector = "[role='radio']"

/** shadcn's `RadioGroup`, for one item's value. A form can focus it, and `onBlur` runs once focus leaves it. */
export function ControlledRadioGroup({
  value,
  onChange,
  items,
  children,
  ref,
  onBlur,
  onFocus,
  ...props
}: ControlledRadioGroupProps) {
  const id = useId()
  const { ref: groupRef, ...groupEvents } = useGroupFocus({ ref, itemSelector, onBlur, onFocus })

  useItemAttributes(groupRef, itemSelector, { "aria-invalid": props["aria-invalid"] })

  return (
    <RadioGroup
      {...props}
      {...groupEvents}
      ref={groupRef}
      value={value ?? null}
      onValueChange={(chosen: string) => onChange(chosen)}
    >
      {items?.map((item) => (
        <Field key={item.value} orientation="horizontal" data-disabled={item.disabled}>
          <RadioGroupItem id={`${id}-${item.value}`} value={item.value} disabled={item.disabled} />
          <FieldLabel htmlFor={`${id}-${item.value}`} style={{ fontWeight: "normal" }}>
            {item.label}
          </FieldLabel>
        </Field>
      )) ?? children}
    </RadioGroup>
  )
}
