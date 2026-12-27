import { useForm } from "@tanstack/react-form"
import type { StartingValues } from "./exampleFields.js"

type TanstackExampleFormOptions = {
  startingValues: StartingValues
  /** The errors a server sends back, by field. */
  getServerErrors?: () => { [name: string]: string } | undefined
  onSave: (values: StartingValues) => void
}

/** A TanStack Form form with what it leaves to the app: focusing an invalid field, and clearing errors while editing. */
export function useTanstackExampleForm({ startingValues, getServerErrors, onSave }: TanstackExampleFormOptions) {
  return useForm({
    defaultValues: startingValues,
    validators: {
      onSubmitAsync: async () => {
        const fields = getServerErrors?.()

        return fields ? { fields } : undefined
      }
    },
    listeners: {
      // An error from leaving a field would otherwise stay until focus leaves it again.
      onChange: ({ fieldApi }) => {
        if (fieldApi.getMeta().errorMap.onBlur !== undefined) {
          void fieldApi.validate("blur")
        }
      }
    },
    onSubmit: ({ value }) => onSave(value),
    onSubmitInvalid: ({ formApi }) => {
      const form = document.getElementById(formApi.formId)
      form?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus()
    }
  })
}

export type TanstackExampleForm = ReturnType<typeof useTanstackExampleForm>
