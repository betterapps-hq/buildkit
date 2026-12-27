import {
  ControlledCombobox,
  ControlledDatePicker,
  ControlledDropdown,
  ControlledRadioGroup,
  ControlledRating,
  ControlledSpinButton,
  ControlledTagPicker,
  ControlledTimePicker
} from "@buildkitgg/fluentui-form-controls"
import { Field } from "@fluentui/react-components"
import type { ReactElement } from "react"
import { Controller, type ControllerRenderProps, type UseFormReturn } from "react-hook-form"
import {
  controlProps,
  fieldLabels,
  getMessageProps,
  requiredMessages,
  type ExampleFieldProps,
  type HandConnectedFieldName,
  type StartingValues
} from "./exampleFields.js"

type FieldProps<TName extends HandConnectedFieldName> = ExampleFieldProps<UseFormReturn<StartingValues>, TName>

type LabelledFieldProps<TName extends HandConnectedFieldName> = FieldProps<TName> & {
  children: (field: ControllerRenderProps<StartingValues, TName>) => ReactElement
}

/** Fluent's `Field` around one control, with its label, hint and error. */
function LabelledField<TName extends HandConnectedFieldName>({
  name,
  form,
  isRequired,
  disabled,
  hint,
  appMessage,
  children
}: LabelledFieldProps<TName>) {
  return (
    <Controller
      name={name}
      control={form.control}
      rules={{ required: isRequired && requiredMessages[name] }}
      render={({ field, fieldState }) => (
        <Field
          label={fieldLabels[name]}
          hint={hint}
          required={isRequired}
          {...getMessageProps(fieldState.error?.message, appMessage)}
        >
          {children({ ...field, disabled: disabled || field.disabled })}
        </Field>
      )}
    />
  )
}

/** Any one of the controls, connected to React Hook Form by hand. */
export function ReactHookFormField({ name, ...options }: FieldProps<HandConnectedFieldName>) {
  switch (name) {
    case "combobox":
      return (
        <LabelledField {...options} name="combobox">
          {(field) => <ControlledCombobox {...field} {...controlProps.combobox} />}
        </LabelledField>
      )

    case "datePicker":
      return (
        <LabelledField {...options} name="datePicker">
          {(field) => <ControlledDatePicker {...field} {...controlProps.datePicker} />}
        </LabelledField>
      )

    case "dropdown":
      return (
        <LabelledField {...options} name="dropdown">
          {(field) => <ControlledDropdown {...field} {...controlProps.dropdown} />}
        </LabelledField>
      )

    case "radioGroup":
      return (
        <LabelledField {...options} name="radioGroup">
          {(field) => <ControlledRadioGroup {...field} {...controlProps.radioGroup} />}
        </LabelledField>
      )

    case "rating":
      return (
        <LabelledField {...options} name="rating">
          {(field) => <ControlledRating {...field} />}
        </LabelledField>
      )

    case "spinButton":
      return (
        <LabelledField {...options} name="spinButton">
          {(field) => <ControlledSpinButton {...field} />}
        </LabelledField>
      )

    case "tagPicker":
      return (
        <LabelledField {...options} name="tagPicker">
          {(field) => <ControlledTagPicker {...field} {...controlProps.tagPicker} />}
        </LabelledField>
      )

    case "timePicker":
      return (
        <LabelledField {...options} name="timePicker">
          {(field) => <ControlledTimePicker {...field} {...controlProps.timePicker} />}
        </LabelledField>
      )
  }
}
