import { useEffect, useState } from "react"
import { useTanstackExampleForm } from "../useTanstackExampleForm.js"
import { fieldHints, type StartingValues } from "./exampleFields.js"
import { PlaygroundForm, type PlaygroundOptions } from "./PlaygroundForm.js"
import { TanstackFormField } from "./TanstackFormField.js"

/** Every control in one TanStack Form form. */
export function TanstackFormPlayground({
  title,
  startingValues,
  isDisabled,
  isChecked,
  appMessage,
  isRequired,
  hasHints
}: PlaygroundOptions) {
  const [saved, setSaved] = useState<StartingValues>()
  const form = useTanstackExampleForm({ startingValues, onSave: setSaved })

  useEffect(() => {
    if (isChecked) {
      void form.validateAllFields("blur")
    }
  }, [form, isChecked])

  return (
    <PlaygroundForm
      id={form.formId}
      title={title}
      saved={saved}
      renderField={(name) => (
        <TanstackFormField
          name={name}
          form={form}
          isRequired={isRequired}
          disabled={isDisabled}
          hint={hasHints ? fieldHints[name] : undefined}
          appMessage={appMessage}
        />
      )}
      onSave={() => void form.handleSubmit()}
      onReset={() => {
        form.reset()
        setSaved(undefined)
      }}
    />
  )
}
