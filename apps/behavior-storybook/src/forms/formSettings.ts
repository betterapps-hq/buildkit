/** The situations a form has to handle, as switches beside it. */
export type FormSettings = {
  hasStartingValue: boolean
  isRequired: boolean
  hasHint: boolean
  hasAppMessage: boolean
  isFieldDisabled: boolean
  isFormDisabled: boolean
  isSaveRefused: boolean
}

export type FormSettingName = keyof FormSettings

export const initialSettings: FormSettings = {
  hasStartingValue: true,
  isRequired: true,
  hasHint: false,
  hasAppMessage: false,
  isFieldDisabled: false,
  isFormDisabled: false,
  isSaveRefused: false
}

export const settingLabels = {
  hasStartingValue: "Start with a value",
  isRequired: "Require a value",
  hasHint: "Show a hint",
  hasAppMessage: "Show a success message",
  isFieldDisabled: "Disable the field",
  isFormDisabled: "Disable the whole form",
  isSaveRefused: "Make the server refuse saves"
} satisfies { [TName in FormSettingName]: string }

export const refusedMessage = "The server didn't accept this value"
