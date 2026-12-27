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
import type { ReactHookFormField } from "./types.js"

/** Fluent's `Checkbox` in a React Hook Form form, for true or false. */
export const CheckboxField: ReactHookFormField<ControlledCheckboxProps> = /* @__PURE__ */ connectField(
  ControlledCheckbox,
  { isLabelBeside: true }
)

/** Fluent's `Combobox` in a React Hook Form form, for one option's value. Typing filters the options. */
export const ComboboxField: ReactHookFormField<ControlledComboboxProps> =
  /* @__PURE__ */ connectField(ControlledCombobox)

/** Fluent's `DatePicker` in a React Hook Form form, for a date. */
export const DatePickerField: ReactHookFormField<ControlledDatePickerProps> =
  /* @__PURE__ */ connectField(ControlledDatePicker)

/** Fluent's `Dropdown` in a React Hook Form form, for one option's value. */
export const DropdownField: ReactHookFormField<ControlledDropdownProps> =
  /* @__PURE__ */ connectField(ControlledDropdown)

/** Fluent's `Input` in a React Hook Form form, for text. */
export const InputField: ReactHookFormField<ControlledInputProps> = /* @__PURE__ */ connectField(ControlledInput)

/** Fluent's `RadioGroup` in a React Hook Form form, for one radio button's value. */
export const RadioGroupField: ReactHookFormField<ControlledRadioGroupProps> =
  /* @__PURE__ */ connectField(ControlledRadioGroup)

/** Fluent's `Rating` in a React Hook Form form, for a number. */
export const RatingField: ReactHookFormField<ControlledRatingProps> = /* @__PURE__ */ connectField(ControlledRating)

/** Fluent's `Slider` in a React Hook Form form, for a number. */
export const SliderField: ReactHookFormField<ControlledSliderProps> = /* @__PURE__ */ connectField(ControlledSlider)

/** Fluent's `SpinButton` in a React Hook Form form, for a number. */
export const SpinButtonField: ReactHookFormField<ControlledSpinButtonProps> =
  /* @__PURE__ */ connectField(ControlledSpinButton)

/** Fluent's `Switch` in a React Hook Form form, for true or false. */
export const SwitchField: ReactHookFormField<ControlledSwitchProps> = /* @__PURE__ */ connectField(ControlledSwitch, {
  isLabelBeside: true
})

/** Fluent's `TagPicker` in a React Hook Form form, for a list of option values. Typing filters the options. */
export const TagPickerField: ReactHookFormField<ControlledTagPickerProps> =
  /* @__PURE__ */ connectField(ControlledTagPicker)

/** Fluent's `Textarea` in a React Hook Form form, for text over several lines. */
export const TextareaField: ReactHookFormField<ControlledTextareaProps> =
  /* @__PURE__ */ connectField(ControlledTextarea)

/** Fluent's `TimePicker` in a React Hook Form form, for a date with the chosen time. */
export const TimePickerField: ReactHookFormField<ControlledTimePickerProps> =
  /* @__PURE__ */ connectField(ControlledTimePicker)
