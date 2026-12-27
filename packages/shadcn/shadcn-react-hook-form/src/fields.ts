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
import type { ReactHookFormField } from "./types.js"

// Some controls hold one value, or a list of them with `multiple`, and each needs its own kind of name. The version for one
// value goes last, because that's the one TypeScript's errors describe.

/** shadcn's `Checkbox` in a React Hook Form form, for true or false. */
export const CheckboxField: ReactHookFormField<ControlledCheckboxProps> = /* @__PURE__ */ connectField(
  ControlledCheckbox,
  { orientation: "horizontal", controlPosition: "start" }
)

/** shadcn's `Combobox` in a React Hook Form form, for one item's value, or a list of them with `multiple`. Typing filters the items. */
export const ComboboxField: ReactHookFormField<Extract<ControlledComboboxProps, { multiple: true }>> &
  ReactHookFormField<Extract<ControlledComboboxProps, { multiple?: false }>> =
  /* @__PURE__ */ connectField(ControlledCombobox)

/** shadcn's date picker in a React Hook Form form, for a date. */
export const DatePickerField: ReactHookFormField<ControlledDatePickerProps> =
  /* @__PURE__ */ connectField(ControlledDatePicker)

/** shadcn's `Input` in a React Hook Form form, for text. */
export const InputField: ReactHookFormField<ControlledInputProps> = /* @__PURE__ */ connectField(ControlledInput)

/** shadcn's `InputOTP` in a React Hook Form form, for a one-time code. */
export const InputOTPField: ReactHookFormField<ControlledInputOTPProps> =
  /* @__PURE__ */ connectField(ControlledInputOTP)

/** shadcn's `NativeSelect` in a React Hook Form form, for one item's value. */
export const NativeSelectField: ReactHookFormField<ControlledNativeSelectProps> =
  /* @__PURE__ */ connectField(ControlledNativeSelect)

/** shadcn's `RadioGroup` in a React Hook Form form, for one item's value. */
export const RadioGroupField: ReactHookFormField<ControlledRadioGroupProps> =
  /* @__PURE__ */ connectField(ControlledRadioGroup)

/** shadcn's `Select` in a React Hook Form form, for one item's value. */
export const SelectField: ReactHookFormField<ControlledSelectProps> = /* @__PURE__ */ connectField(ControlledSelect)

/** shadcn's `Slider` in a React Hook Form form, for a number. */
export const SliderField: ReactHookFormField<ControlledSliderProps> = /* @__PURE__ */ connectField(ControlledSlider)

/** shadcn's `Switch` in a React Hook Form form, for true or false. */
export const SwitchField: ReactHookFormField<ControlledSwitchProps> = /* @__PURE__ */ connectField(ControlledSwitch, {
  orientation: "horizontal"
})

/** shadcn's `Textarea` in a React Hook Form form, for text over several lines. */
export const TextareaField: ReactHookFormField<ControlledTextareaProps> =
  /* @__PURE__ */ connectField(ControlledTextarea)

/** shadcn's `ToggleGroup` in a React Hook Form form, for one item's value, or a list of them with `multiple`. */
export const ToggleGroupField: ReactHookFormField<Extract<ControlledToggleGroupProps, { multiple: true }>> &
  ReactHookFormField<Extract<ControlledToggleGroupProps, { multiple?: false }>> =
  /* @__PURE__ */ connectField(ControlledToggleGroup)
