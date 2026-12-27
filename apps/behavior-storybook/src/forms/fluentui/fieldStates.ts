import { filledValues, type AppMessage, type StartingValues } from "./exampleFields.js"

export type FieldState = {
  title: string
  startingValues: StartingValues
  isDisabled?: boolean
  /** Check the form as soon as it opens, so every error shows. */
  isChecked?: boolean
  /** A message from the app rather than the form. */
  appMessage?: AppMessage
}

export const fieldStates: readonly FieldState[] = [
  { title: "Empty", startingValues: {} },
  { title: "Filled", startingValues: filledValues },
  { title: "Error", startingValues: {}, isChecked: true },
  {
    title: "Success",
    startingValues: filledValues,
    appMessage: { validationState: "success", validationMessage: "Looks good" }
  },
  {
    title: "Warning",
    startingValues: filledValues,
    appMessage: { validationState: "warning", validationMessage: "Check this before you save" }
  },
  { title: "Disabled", startingValues: filledValues, isDisabled: true }
]
