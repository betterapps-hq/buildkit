import {
  ControlledCombobox,
  ControlledDatePicker,
  ControlledRadioGroup,
  ControlledRating,
  ControlledTimePicker
} from "@buildkitgg/fluentui-form-controls"
import { Field, Radio } from "@fluentui/react-components"
import type { ReactElement } from "react"
import { Controller, type ControllerRenderProps, type UseFormReturn } from "react-hook-form"
import {
  cities,
  exampleDay,
  fieldLabels,
  formatDay,
  getMessageProps,
  plans,
  requiredMessages,
  type AppMessage,
  type ExampleFieldName,
  type StartingValues
} from "./exampleFields.js"

type FieldOptions = {
  form: UseFormReturn<StartingValues>
  isRequired: boolean
  disabled?: boolean
  hint?: string
  appMessage?: AppMessage
}

type LabelledFieldProps<TName extends ExampleFieldName> = FieldOptions & {
  name: TName
  children: (field: ControllerRenderProps<StartingValues, TName>) => ReactElement
}

/** Fluent's `Field` around one control, with its label, hint and error. */
function LabelledField<TName extends ExampleFieldName>({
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

/** Any one of the controls, in a React Hook Form form. */
export function ReactHookFormField({ name, ...options }: FieldOptions & { name: ExampleFieldName }) {
  switch (name) {
    case "combobox":
      return (
        <LabelledField {...options} name="combobox">
          {(field) => <ControlledCombobox {...field} options={cities} placeholder="Search cities" />}
        </LabelledField>
      )

    case "datePicker":
      return (
        <LabelledField {...options} name="datePicker">
          {(field) => (
            <ControlledDatePicker
              {...field}
              placeholder="Choose a date"
              initialPickerDate={exampleDay}
              formatDate={formatDay}
            />
          )}
        </LabelledField>
      )

    case "radioGroup":
      return (
        <LabelledField {...options} name="radioGroup">
          {(field) => (
            <ControlledRadioGroup {...field}>
              {plans.map((plan) => (
                <Radio key={plan.value} {...plan} disabled={field.disabled || plan.disabled} />
              ))}
            </ControlledRadioGroup>
          )}
        </LabelledField>
      )

    case "rating":
      return (
        <LabelledField {...options} name="rating">
          {(field) => <ControlledRating {...field} />}
        </LabelledField>
      )

    case "timePicker":
      return (
        <LabelledField {...options} name="timePicker">
          {(field) => (
            <ControlledTimePicker
              {...field}
              placeholder="Choose a time"
              dateAnchor={exampleDay}
              startHour={8}
              endHour={18}
              hourCycle="h23"
            />
          )}
        </LabelledField>
      )
  }
}
