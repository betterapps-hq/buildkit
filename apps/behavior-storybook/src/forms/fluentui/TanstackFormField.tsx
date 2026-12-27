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
import type { TanstackExampleForm } from "../useTanstackExampleForm.js"
import {
  controlProps,
  fieldLabels,
  getMessageProps,
  requiredMessages,
  type ExampleFieldProps,
  type HandConnectedFieldName,
  type StartingValues
} from "./exampleFields.js"

type TanstackFormFieldProps = ExampleFieldProps<TanstackExampleForm<StartingValues>, HandConnectedFieldName>

/** Any one of the controls, connected to TanStack Form by hand. */
export function TanstackFormField({ name, form, isRequired, disabled, hint, appMessage }: TanstackFormFieldProps) {
  const getRequiredError = (value: StartingValues[HandConnectedFieldName]) => {
    const isEmpty = !value || (Array.isArray(value) && value.length === 0)

    return isRequired && isEmpty ? requiredMessages[name] : undefined
  }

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
                {...controlProps.combobox}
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
                {...controlProps.datePicker}
              />
            </Field>
          )}
        </form.Field>
      )

    case "dropdown":
      return (
        <form.Field name="dropdown" validators={{ onBlur: ({ value }) => getRequiredError(value) }}>
          {(field) => (
            <Field {...getFieldProps(field.state.meta.errors[0])}>
              <ControlledDropdown
                name={field.name}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                disabled={disabled}
                {...controlProps.dropdown}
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
                {...controlProps.radioGroup}
              />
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

    case "spinButton":
      return (
        <form.Field name="spinButton" validators={{ onBlur: ({ value }) => getRequiredError(value) }}>
          {(field) => (
            <Field {...getFieldProps(field.state.meta.errors[0])}>
              <ControlledSpinButton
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

    case "tagPicker":
      return (
        <form.Field name="tagPicker" validators={{ onBlur: ({ value }) => getRequiredError(value) }}>
          {(field) => (
            <Field {...getFieldProps(field.state.meta.errors[0])}>
              <ControlledTagPicker
                name={field.name}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                disabled={disabled}
                {...controlProps.tagPicker}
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
                {...controlProps.timePicker}
              />
            </Field>
          )}
        </form.Field>
      )
  }
}
