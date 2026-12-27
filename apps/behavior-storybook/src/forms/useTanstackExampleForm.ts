import { useForm } from "@tanstack/react-form"

type TanstackExampleFormOptions<TValues> = {
  startingValues: TValues
  /** The errors a server sends back, by field. */
  getServerErrors?: () => { [name: string]: string } | undefined
  onSave: (values: TValues) => void
  /** False for fields that focus themselves and clear their own errors, as the field packages' do. */
  hasErrorHandling?: boolean
}

/** A TanStack Form form, with what it leaves to the app: focusing an invalid field, and clearing errors while editing. */
export function useTanstackExampleForm<TValues>({
  startingValues,
  getServerErrors,
  onSave,
  hasErrorHandling = true
}: TanstackExampleFormOptions<TValues>) {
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
        if (hasErrorHandling && fieldApi.getMeta().errorMap.onBlur !== undefined) {
          void fieldApi.validate("blur")
        }
      }
    },
    onSubmit: ({ value }) => onSave(value),
    onSubmitInvalid: ({ formApi }) => {
      if (hasErrorHandling) {
        const form = document.getElementById(formApi.formId)
        form?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus()
      }
    }
  })
}

export type TanstackExampleForm<TValues> = ReturnType<typeof useTanstackExampleForm<TValues>>
