import {
  ControlledCheckbox,
  ControlledCombobox,
  ControlledDatePicker,
  ControlledDropdown,
  ControlledInput,
  ControlledRadioGroup,
  ControlledRating,
  ControlledSlider,
  ControlledSpinButton,
  ControlledSwitch,
  ControlledTagPicker,
  ControlledTextarea,
  ControlledTimePicker,
  type ControlledCheckboxProps,
  type ControlledComboboxProps,
  type ControlledDatePickerProps,
  type ControlledDropdownProps,
  type ControlledInputProps,
  type ControlledRadioGroupProps,
  type ControlledRatingProps,
  type ControlledSliderProps,
  type ControlledSpinButtonProps,
  type ControlledSwitchProps,
  type ControlledTagPickerProps,
  type ControlledTextareaProps,
  type ControlledTimePickerProps
} from "@buildkitgg/fluentui-form-controls"
import { connectField } from "./connectField.js"
import type { TanstackFormField } from "./types.js"

/** Fluent's `Checkbox` in a TanStack Form form, for true or false. */
export const CheckboxField: TanstackFormField<ControlledCheckboxProps> = /* @__PURE__ */ connectField(
  ControlledCheckbox,
  { isLabelBeside: true }
)

/** Fluent's `Combobox` in a TanStack Form form, for one option's value. Typing filters the options. */
export const ComboboxField: TanstackFormField<ControlledComboboxProps> =
  /* @__PURE__ */ connectField(ControlledCombobox)

/** Fluent's `DatePicker` in a TanStack Form form, for a date. */
export const DatePickerField: TanstackFormField<ControlledDatePickerProps> =
  /* @__PURE__ */ connectField(ControlledDatePicker)

/** Fluent's `Dropdown` in a TanStack Form form, for one option's value. */
export const DropdownField: TanstackFormField<ControlledDropdownProps> =
  /* @__PURE__ */ connectField(ControlledDropdown)

/** Fluent's `Input` in a TanStack Form form, for text. */
export const InputField: TanstackFormField<ControlledInputProps> = /* @__PURE__ */ connectField(ControlledInput)

/** Fluent's `RadioGroup` in a TanStack Form form, for one radio button's value. */
export const RadioGroupField: TanstackFormField<ControlledRadioGroupProps> =
  /* @__PURE__ */ connectField(ControlledRadioGroup)

/** Fluent's `Rating` in a TanStack Form form, for a number. */
export const RatingField: TanstackFormField<ControlledRatingProps> = /* @__PURE__ */ connectField(ControlledRating)

/** Fluent's `Slider` in a TanStack Form form, for a number. */
export const SliderField: TanstackFormField<ControlledSliderProps> = /* @__PURE__ */ connectField(ControlledSlider)

/** Fluent's `SpinButton` in a TanStack Form form, for a number. */
export const SpinButtonField: TanstackFormField<ControlledSpinButtonProps> =
  /* @__PURE__ */ connectField(ControlledSpinButton)

/** Fluent's `Switch` in a TanStack Form form, for true or false. */
export const SwitchField: TanstackFormField<ControlledSwitchProps> = /* @__PURE__ */ connectField(ControlledSwitch, {
  isLabelBeside: true
})

/** Fluent's `TagPicker` in a TanStack Form form, for a list of option values. Typing filters the options. */
export const TagPickerField: TanstackFormField<ControlledTagPickerProps> =
  /* @__PURE__ */ connectField(ControlledTagPicker)

/** Fluent's `Textarea` in a TanStack Form form, for text over several lines. */
export const TextareaField: TanstackFormField<ControlledTextareaProps> =
  /* @__PURE__ */ connectField(ControlledTextarea)

/** Fluent's `TimePicker` in a TanStack Form form, for a date with the chosen time. */
export const TimePickerField: TanstackFormField<ControlledTimePickerProps> =
  /* @__PURE__ */ connectField(ControlledTimePicker)
