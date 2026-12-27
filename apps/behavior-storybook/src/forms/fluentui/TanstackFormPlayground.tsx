import { useEffect, useState, type ComponentType } from "react"
import { useTanstackExampleForm, type TanstackExampleForm } from "../useTanstackExampleForm.js"
import { fieldHints, type ExampleFieldName, type ExampleFieldProps, type StartingValues } from "./exampleFields.js"
import { PlaygroundForm, type PlaygroundOptions } from "./PlaygroundForm.js"

type TanstackFormPlaygroundProps<TName extends ExampleFieldName> = PlaygroundOptions & {
  names: readonly TName[]
  Field: ComponentType<ExampleFieldProps<TanstackExampleForm<StartingValues>, TName>>
  hasErrorHandling?: boolean
}

/** Every field in one TanStack Form form. */
export function TanstackFormPlayground<TName extends ExampleFieldName>({
  names,
  Field,
  hasErrorHandling,
  title,
  startingValues,
  isDisabled,
  isChecked,
  appMessage,
  isRequired,
  hasHints
}: TanstackFormPlaygroundProps<TName>) {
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
      names={names}
      saved={saved}
      renderField={(name) => (
        <Field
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
