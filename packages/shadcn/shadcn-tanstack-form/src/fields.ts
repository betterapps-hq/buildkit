import {
  ControlledCheckbox,
  ControlledCombobox,
  ControlledDatePicker,
  ControlledInput,
  ControlledInputOTP,
  ControlledNativeSelect,
  ControlledRadioGroup,
  ControlledSelect,
  ControlledSlider,
  ControlledSwitch,
  ControlledTextarea,
  ControlledToggleGroup,
  type ControlledCheckboxProps,
  type ControlledComboboxProps,
  type ControlledDatePickerProps,
  type ControlledInputProps,
  type ControlledInputOTPProps,
  type ControlledNativeSelectProps,
  type ControlledRadioGroupProps,
  type ControlledSelectProps,
  type ControlledSliderProps,
  type ControlledSwitchProps,
  type ControlledTextareaProps,
  type ControlledToggleGroupProps
} from "@buildkitgg/shadcn-form-controls"
import { connectField } from "./connectField.js"
import type { TanstackFormField } from "./types.js"

// Some controls hold one value, or a list of them with `multiple`, and each needs its own kind of name. The version for one
// value goes last, because that's the one TypeScript's errors describe.

/** shadcn's `Checkbox` in a TanStack Form form, for true or false. */
export const CheckboxField: TanstackFormField<ControlledCheckboxProps> = /* @__PURE__ */ connectField(
  ControlledCheckbox,
  { orientation: "horizontal", controlPosition: "start" }
)

/** shadcn's `Combobox` in a TanStack Form form, for one item's value, or a list of them with `multiple`. Typing filters the items. */
export const ComboboxField: TanstackFormField<Extract<ControlledComboboxProps, { multiple: true }>> &
  TanstackFormField<Extract<ControlledComboboxProps, { multiple?: false }>> =
  /* @__PURE__ */ connectField(ControlledCombobox)

/** shadcn's date picker in a TanStack Form form, for a date. */
export const DatePickerField: TanstackFormField<ControlledDatePickerProps> =
  /* @__PURE__ */ connectField(ControlledDatePicker)

/** shadcn's `Input` in a TanStack Form form, for text. */
export const InputField: TanstackFormField<ControlledInputProps> = /* @__PURE__ */ connectField(ControlledInput)

/** shadcn's `InputOTP` in a TanStack Form form, for a one-time code. */
export const InputOTPField: TanstackFormField<ControlledInputOTPProps> =
  /* @__PURE__ */ connectField(ControlledInputOTP)

/** shadcn's `NativeSelect` in a TanStack Form form, for one item's value. */
export const NativeSelectField: TanstackFormField<ControlledNativeSelectProps> =
  /* @__PURE__ */ connectField(ControlledNativeSelect)

/** shadcn's `RadioGroup` in a TanStack Form form, for one item's value. */
export const RadioGroupField: TanstackFormField<ControlledRadioGroupProps> =
  /* @__PURE__ */ connectField(ControlledRadioGroup)

/** shadcn's `Select` in a TanStack Form form, for one item's value. */
export const SelectField: TanstackFormField<ControlledSelectProps> = /* @__PURE__ */ connectField(ControlledSelect)

/** shadcn's `Slider` in a TanStack Form form, for a number. */
export const SliderField: TanstackFormField<ControlledSliderProps> = /* @__PURE__ */ connectField(ControlledSlider)

/** shadcn's `Switch` in a TanStack Form form, for true or false. */
export const SwitchField: TanstackFormField<ControlledSwitchProps> = /* @__PURE__ */ connectField(ControlledSwitch, {
  orientation: "horizontal"
})

/** shadcn's `Textarea` in a TanStack Form form, for text over several lines. */
export const TextareaField: TanstackFormField<ControlledTextareaProps> =
  /* @__PURE__ */ connectField(ControlledTextarea)

/** shadcn's `ToggleGroup` in a TanStack Form form, for one item's value, or a list of them with `multiple`. */
export const ToggleGroupField: TanstackFormField<Extract<ControlledToggleGroupProps, { multiple: true }>> &
  TanstackFormField<Extract<ControlledToggleGroupProps, { multiple?: false }>> =
  /* @__PURE__ */ connectField(ControlledToggleGroup)
