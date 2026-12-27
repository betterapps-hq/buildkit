import { emptyValues, filledValues, type StartingValues } from "./exampleFields.js"

export type FieldState = {
  title: string
  startingValues: StartingValues
  isDisabled?: boolean
  /** Check the form as soon as it opens, so every error shows. */
  isChecked?: boolean
}

export const fieldStates: readonly FieldState[] = [
  { title: "Empty", startingValues: emptyValues },
  { title: "Filled", startingValues: filledValues },
  { title: "Error", startingValues: emptyValues, isChecked: true },
  { title: "Disabled", startingValues: filledValues, isDisabled: true }
]
