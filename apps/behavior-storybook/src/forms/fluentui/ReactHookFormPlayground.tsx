import { useEffect, useState, type ComponentType } from "react"
import { useForm, type UseFormReturn } from "react-hook-form"
import { fieldHints, type ExampleFieldName, type ExampleFieldProps, type StartingValues } from "./exampleFields.js"
import { PlaygroundForm, type PlaygroundOptions } from "./PlaygroundForm.js"

type ReactHookFormPlaygroundProps<TName extends ExampleFieldName> = PlaygroundOptions & {
  names: readonly TName[]
  Field: ComponentType<ExampleFieldProps<UseFormReturn<StartingValues>, TName>>
}

/** Every field in one React Hook Form form. */
export function ReactHookFormPlayground<TName extends ExampleFieldName>({
  names,
  Field,
  title,
  startingValues,
  isDisabled,
  isChecked,
  appMessage,
  isRequired,
  hasHints
}: ReactHookFormPlaygroundProps<TName>) {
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
      onSave={() => void form.handleSubmit((values) => setSaved(values))()}
      onReset={() => {
        form.reset()
        setSaved(undefined)
      }}
    />
  )
}
