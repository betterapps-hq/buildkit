import { useEffect, useState, type ComponentType } from "react"
import { useTanstackExampleForm, type TanstackExampleForm } from "../useTanstackExampleForm.js"
import { fieldText, type ExampleFieldProps, type StartingValues } from "./exampleFields.js"
import { PlaygroundForm, type PlaygroundOptions } from "./PlaygroundForm.js"

type TanstackFormPlaygroundProps = PlaygroundOptions & {
  Field: ComponentType<ExampleFieldProps<TanstackExampleForm<StartingValues>>>
  hasErrorHandling?: boolean
}

/** Every control in one TanStack Form form. */
export function TanstackFormPlayground({
  Field,
  hasErrorHandling,
  title,
  startingValues,
  isDisabled,
  isChecked,
  isRequired,
  hasHints
}: TanstackFormPlaygroundProps) {
  const [saved, setSaved] = useState<StartingValues>()
  const form = useTanstackExampleForm({ startingValues, onSave: setSaved, hasErrorHandling })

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
        <Field
          name={name}
          form={form}
          isRequired={isRequired}
          disabled={isDisabled}
          hint={hasHints ? fieldText[name].hint : undefined}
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
