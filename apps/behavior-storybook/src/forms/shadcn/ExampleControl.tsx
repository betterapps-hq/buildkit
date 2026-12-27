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
  FormField,
  type FormFieldProps
} from "@buildkitgg/shadcn-form-controls"
import { Field, FieldLabel } from "@buildkitgg/shadcn/field"
import { RadioGroupItem } from "@buildkitgg/shadcn/radio-group"
import { ToggleGroupItem } from "@buildkitgg/shadcn/toggle-group"
import { controlProps } from "./controlProps.js"
import { alignments, fieldText, plans, type ExampleFieldName, type StartingValues } from "./exampleFields.js"

/** What either form library passes to a control. */
type FieldBinding<TName extends ExampleFieldName> = {
  name: TName
  value: StartingValues[TName]
  onChange: (value: StartingValues[TName]) => void
  onBlur: () => void
  disabled: boolean
  /** React Hook Form focuses an invalid field through this. */
  ref?: (element: HTMLElement | null) => void
}

/** The same for any of the controls, where `name` says which. */
export type AnyFieldBinding = { [TName in ExampleFieldName]: FieldBinding<TName> }[ExampleFieldName]

type ExampleControlProps = Pick<FormFieldProps, "error" | "hint" | "required"> & { field: AnyFieldBinding }

/** Any one of the controls in a `FormField`, wired as an app would. */
export function ExampleControl({ field, ...options }: ExampleControlProps) {
  const fieldProps = { ...options, label: fieldText[field.name].label, "data-disabled": field.disabled }

  switch (field.name) {
    case "input":
      return <FormField {...fieldProps}>{(control) => <ControlledInput {...field} {...control} />}</FormField>

    case "textarea":
      return <FormField {...fieldProps}>{(control) => <ControlledTextarea {...field} {...control} />}</FormField>

    case "inputOtp":
      return (
        <FormField {...fieldProps}>
          {(control) => <ControlledInputOTP {...field} {...control} {...controlProps.inputOtp} />}
        </FormField>
      )

    case "nativeSelect":
      return (
        <FormField {...fieldProps}>
          {(control) => <ControlledNativeSelect {...field} {...control} {...controlProps.nativeSelect} />}
        </FormField>
      )

    case "select":
      return (
        <FormField {...fieldProps}>
          {(control) => <ControlledSelect {...field} {...control} {...controlProps.select} />}
        </FormField>
      )

    case "combobox":
      return (
        <FormField {...fieldProps}>
          {(control) => <ControlledCombobox {...field} {...control} {...controlProps.combobox} />}
        </FormField>
      )

    case "comboboxChips":
      return (
        <FormField {...fieldProps}>
          {(control) => <ControlledCombobox {...field} {...control} {...controlProps.comboboxChips} />}
        </FormField>
      )

    case "datePicker":
      return (
        <FormField {...fieldProps}>
          {(control) => <ControlledDatePicker {...field} {...control} {...controlProps.datePicker} />}
        </FormField>
      )

    case "checkbox":
      return (
        <FormField {...fieldProps} orientation="horizontal" controlPosition="start">
          {(control) => <ControlledCheckbox {...field} {...control} />}
        </FormField>
      )

    case "switch":
      return (
        <FormField {...fieldProps} orientation="horizontal">
          {(control) => <ControlledSwitch {...field} {...control} />}
        </FormField>
      )

    // These two lay out their own items, as an app can. The packaged fields build theirs from `items`.
    case "radioGroup":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <ControlledRadioGroup {...field} {...control}>
              {plans.map((plan) => (
                <Field key={plan.value} orientation="horizontal">
                  <RadioGroupItem id={`${control.id}-${plan.value}`} value={plan.value} disabled={plan.disabled} />
                  <FieldLabel htmlFor={`${control.id}-${plan.value}`}>{plan.label}</FieldLabel>
                </Field>
              ))}
            </ControlledRadioGroup>
          )}
        </FormField>
      )

    case "toggleGroup":
      return (
        <FormField {...fieldProps}>
          {(control) => (
            <ControlledToggleGroup {...field} {...control} variant="outline">
              {alignments.map((alignment) => (
                <ToggleGroupItem key={alignment.value} value={alignment.value}>
                  {alignment.label}
                </ToggleGroupItem>
              ))}
            </ControlledToggleGroup>
          )}
        </FormField>
      )

    case "slider":
      return (
        <FormField {...fieldProps}>
          {(control) => <ControlledSlider {...field} {...control} {...controlProps.slider} />}
        </FormField>
      )
  }
}
