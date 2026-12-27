import {
  CheckboxField,
  ComboboxField,
  DatePickerField,
  DropdownField,
  InputField,
  RadioGroupField,
  RatingField,
  SliderField,
  SpinButtonField,
  SwitchField,
  TagPickerField,
  TextareaField,
  TimePickerField
} from "@buildkitgg/fluentui-tanstack-form"
import type { TanstackExampleForm } from "../useTanstackExampleForm.js"
import {
  controlProps,
  fieldLabels,
  requiredMessages,
  type ExampleFieldName,
  type ExampleFieldProps,
  type StartingValues
} from "./exampleFields.js"

type PackagedTanstackFormFieldProps = ExampleFieldProps<TanstackExampleForm<StartingValues>, ExampleFieldName>

/** Any one of the fields from the TanStack Form package. */
export function PackagedTanstackFormField({
  name,
  isRequired,
  appMessage,
  ...options
}: PackagedTanstackFormFieldProps) {
  const fieldProps = {
    ...options,
    label: fieldLabels[name],
    required: isRequired && requiredMessages[name],
    fieldProps: appMessage
  }

  switch (name) {
    case "checkbox":
      return <CheckboxField {...fieldProps} name="checkbox" />

    case "combobox":
      return <ComboboxField {...fieldProps} name="combobox" {...controlProps.combobox} />

    case "datePicker":
      return <DatePickerField {...fieldProps} name="datePicker" {...controlProps.datePicker} />

    case "dropdown":
      return <DropdownField {...fieldProps} name="dropdown" {...controlProps.dropdown} />

    case "input":
      return <InputField {...fieldProps} name="input" />

    case "radioGroup":
      return <RadioGroupField {...fieldProps} name="radioGroup" {...controlProps.radioGroup} />

    case "rating":
      return <RatingField {...fieldProps} name="rating" />

    case "slider":
      return <SliderField {...fieldProps} name="slider" />

    case "spinButton":
      return <SpinButtonField {...fieldProps} name="spinButton" />

    case "switch":
      return <SwitchField {...fieldProps} name="switch" />

    case "tagPicker":
      return <TagPickerField {...fieldProps} name="tagPicker" {...controlProps.tagPicker} />

    case "textarea":
      return <TextareaField {...fieldProps} name="textarea" />

    case "timePicker":
      return <TimePickerField {...fieldProps} name="timePicker" {...controlProps.timePicker} />
  }
}
