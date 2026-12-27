import {
  ControlledCombobox,
  ControlledDatePicker,
  ControlledRadioGroup,
  ControlledRating,
  ControlledTimePicker
} from "@buildkitgg/fluentui-form-controls"
import { Field, Radio } from "@fluentui/react-components"
import type { TanstackExampleForm } from "../useTanstackExampleForm.js"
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

type TanstackFormFieldProps = {
  name: ExampleFieldName
  form: TanstackExampleForm<StartingValues>
  isRequired: boolean
  disabled?: boolean
  hint?: string
  appMessage?: AppMessage
}

/** Any one of the controls, in a TanStack Form form. */
export function TanstackFormField({ name, form, isRequired, disabled, hint, appMessage }: TanstackFormFieldProps) {
  const getRequiredError = (value: StartingValues[ExampleFieldName]) =>
    isRequired && !value ? requiredMessages[name] : undefined

  const getFieldProps = (error: string | undefined) => ({
    label: fieldLabels[name],
    hint,
    required: isRequired,
    ...getMessageProps(error, appMessage)
  })

  switch (name) {
    case "combobox":
      return (
        <form.Field name="combobox" validators={{ onBlur: ({ value }) => getRequiredError(value) }}>
          {(field) => (
            <Field {...getFieldProps(field.state.meta.errors[0])}>
              <ControlledCombobox
                name={field.name}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                disabled={disabled}
                options={cities}
                placeholder="Search cities"
              />
            </Field>
          )}
        </form.Field>
      )

    case "datePicker":
      return (
        <form.Field name="datePicker" validators={{ onBlur: ({ value }) => getRequiredError(value) }}>
          {(field) => (
            <Field {...getFieldProps(field.state.meta.errors[0])}>
              <ControlledDatePicker
                name={field.name}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                disabled={disabled}
                placeholder="Choose a date"
                initialPickerDate={exampleDay}
                formatDate={formatDay}
              />
            </Field>
          )}
        </form.Field>
      )

    case "radioGroup":
      return (
        <form.Field name="radioGroup" validators={{ onBlur: ({ value }) => getRequiredError(value) }}>
          {(field) => (
            <Field {...getFieldProps(field.state.meta.errors[0])}>
              <ControlledRadioGroup
                name={field.name}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                disabled={disabled}
              >
                {plans.map((plan) => (
                  <Radio key={plan.value} {...plan} disabled={disabled || plan.disabled} />
                ))}
              </ControlledRadioGroup>
            </Field>
          )}
        </form.Field>
      )

    case "rating":
      return (
        <form.Field name="rating" validators={{ onBlur: ({ value }) => getRequiredError(value) }}>
          {(field) => (
            <Field {...getFieldProps(field.state.meta.errors[0])}>
              <ControlledRating
                name={field.name}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                disabled={disabled}
              />
            </Field>
          )}
        </form.Field>
      )

    case "timePicker":
      return (
        <form.Field name="timePicker" validators={{ onBlur: ({ value }) => getRequiredError(value) }}>
          {(field) => (
            <Field {...getFieldProps(field.state.meta.errors[0])}>
              <ControlledTimePicker
                name={field.name}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                disabled={disabled}
                placeholder="Choose a time"
                dateAnchor={exampleDay}
                startHour={8}
                endHour={18}
                hourCycle="h23"
              />
            </Field>
          )}
        </form.Field>
      )
  }
}
