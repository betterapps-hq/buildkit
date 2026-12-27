import {
  CheckboxField,
  ComboboxField,
  DatePickerField,
  InputField,
  InputOTPField,
  NativeSelectField,
  RadioGroupField,
  SelectField,
  SliderField,
  SwitchField,
  TextareaField,
  ToggleGroupField
} from "@buildkitgg/shadcn-tanstack-form"
import type { TanstackExampleForm } from "../useTanstackExampleForm.js"
import { controlProps } from "./controlProps.js"
import { fieldText, type ExampleFieldProps, type StartingValues } from "./exampleFields.js"

/** Any one of the fields from the TanStack Form package. */
export function PackagedTanstackFormField({
  name,
  isRequired,
  ...options
}: ExampleFieldProps<TanstackExampleForm<StartingValues>>) {
  const { label, requiredMessage } = fieldText[name]
  const fieldProps = { ...options, label, required: isRequired && requiredMessage }

  switch (name) {
    case "checkbox":
      return <CheckboxField {...fieldProps} name="checkbox" />

    case "combobox":
      return <ComboboxField {...fieldProps} name="combobox" {...controlProps.combobox} />

    case "comboboxChips":
      return <ComboboxField {...fieldProps} name="comboboxChips" {...controlProps.comboboxChips} />

    case "datePicker":
      return <DatePickerField {...fieldProps} name="datePicker" {...controlProps.datePicker} />

    case "input":
      return <InputField {...fieldProps} name="input" />

    case "inputOtp":
      return <InputOTPField {...fieldProps} name="inputOtp" {...controlProps.inputOtp} />

    case "nativeSelect":
      return <NativeSelectField {...fieldProps} name="nativeSelect" {...controlProps.nativeSelect} />

    case "radioGroup":
      return <RadioGroupField {...fieldProps} name="radioGroup" {...controlProps.radioGroup} />

    case "select":
      return <SelectField {...fieldProps} name="select" {...controlProps.select} />

    case "slider":
      return <SliderField {...fieldProps} name="slider" {...controlProps.slider} />

    case "switch":
      return <SwitchField {...fieldProps} name="switch" />

    case "textarea":
      return <TextareaField {...fieldProps} name="textarea" />

    case "toggleGroup":
      return <ToggleGroupField {...fieldProps} name="toggleGroup" {...controlProps.toggleGroup} />
  }
}
