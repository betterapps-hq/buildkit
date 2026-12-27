import { useStore, type AnyFormApi } from "@tanstack/react-form"
import { useState } from "react"
import { getFormErrorMessage } from "./getFormErrorMessage.js"
import type { FormWithValues } from "./types.js"

/**
 * The message of an error about the whole form. A failed save's stays until someone edits a field or saves again.
 * TanStack Form already drops it when focus leaves a field. Pressing Save does that too, so the button would move away
 * from the pointer before the click.
 */
export function useFormErrorMessage(form: FormWithValues<unknown>): string | undefined {
  // SAFETY: only forms from `useForm` match FormWithValues, and each of them is a FormApi.
  const { store } = form as AnyFormApi
  const message = useStore(store, (state) => getFormErrorMessage(state.errors))
  const saveMessage = useStore(store, (state) => getFormErrorMessage([state.errorMap.onSubmit]))
  const values = useStore(store, (state) => state.values)
  const attempts = useStore(store, (state) => state.submissionAttempts)
  const [failedSave, setFailedSave] = useState({ message: saveMessage, values, attempts })
  const isUnchanged = values === failedSave.values && attempts === failedSave.attempts

  if (saveMessage && !(isUnchanged && saveMessage === failedSave.message)) {
    setFailedSave({ message: saveMessage, values, attempts })
  }

  return message ?? (isUnchanged ? failedSave.message : undefined)
}
