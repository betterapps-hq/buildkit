import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { fieldHints, type StartingValues } from "./exampleFields.js"
import { PlaygroundForm, type PlaygroundOptions } from "./PlaygroundForm.js"
import { ReactHookFormField } from "./ReactHookFormField.js"

/** Every control in one React Hook Form form. */
export function ReactHookFormPlayground({
  title,
  startingValues,
  isDisabled,
  isChecked,
  appMessage,
  isRequired,
  hasHints
}: PlaygroundOptions) {
  const [saved, setSaved] = useState<StartingValues>()
  const form = useForm<StartingValues>({ defaultValues: startingValues, mode: "onTouched" })
  const { trigger } = form

  useEffect(() => {
    if (isChecked) {
      void trigger()
    }
  }, [isChecked, trigger])

  return (
    <PlaygroundForm
      title={title}
      saved={saved}
      renderField={(name) => (
        <ReactHookFormField
          name={name}
          form={form}
          isRequired={isRequired}
          disabled={isDisabled}
          hint={hasHints ? fieldHints[name] : undefined}
          appMessage={appMessage}
        />
      )}
      onSave={() => void form.handleSubmit((values) => setSaved(values))()}
      onReset={() => {
        form.reset()
        setSaved(undefined)
      }}
    />
  )
}
