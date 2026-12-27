import { useEffect, useState, type ComponentType } from "react"
import { useForm, type UseFormReturn } from "react-hook-form"
import { fieldText, type ExampleFieldProps, type StartingValues } from "./exampleFields.js"
import { PlaygroundForm, type PlaygroundOptions } from "./PlaygroundForm.js"

type ReactHookFormPlaygroundProps = PlaygroundOptions & {
  Field: ComponentType<ExampleFieldProps<UseFormReturn<StartingValues>>>
}

/** Every control in one React Hook Form form. */
export function ReactHookFormPlayground({
  Field,
  title,
  startingValues,
  isDisabled,
  isChecked,
  isRequired,
  hasHints
}: ReactHookFormPlaygroundProps) {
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
        <Field
          name={name}
          form={form}
          isRequired={isRequired}
          disabled={isDisabled}
          hint={hasHints ? fieldText[name].hint : undefined}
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
