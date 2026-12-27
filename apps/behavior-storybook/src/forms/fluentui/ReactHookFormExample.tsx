import { useState, type ComponentType } from "react"
import { useForm, type UseFormReturn } from "react-hook-form"
import { initialSettings, refusedMessage, type FormSettings } from "../formSettings.js"
import {
  describeValue,
  fieldHints,
  filledValues,
  type ExampleFieldName,
  type ExampleFieldProps,
  type StartingValues
} from "./exampleFields.js"
import { FormExample, getAppMessage } from "./FormExample.js"

type ReactHookFormExampleProps<TName extends ExampleFieldName> = {
  name: TName
  Field: ComponentType<ExampleFieldProps<UseFormReturn<StartingValues>, TName>>
}

type ExampleFormProps<TName extends ExampleFieldName> = ReactHookFormExampleProps<TName> & {
  settings: FormSettings
  onSettingsChange: (settings: FormSettings) => void
}

function ExampleForm<TName extends ExampleFieldName>({
  name,
  Field,
  settings,
  onSettingsChange
}: ExampleFormProps<TName>) {
  const [savedValue, setSavedValue] = useState<string>()

  const form = useForm<StartingValues>({
    defaultValues: settings.hasStartingValue ? filledValues : undefined,
    disabled: settings.isFormDisabled,
    mode: "onTouched"
  })

  const save = form.handleSubmit((values) => {
    if (settings.isSaveRefused) {
      form.setError(name, { message: refusedMessage }, { shouldFocus: true })
    } else {
      setSavedValue(describeValue(values[name]))
    }
  })

  return (
    <FormExample
      settings={settings}
      settingNames={[
        "hasStartingValue",
        "isRequired",
        "hasHint",
        "hasAppMessage",
        "isFieldDisabled",
        "isFormDisabled",
        "isSaveRefused"
      ]}
      savedValue={savedValue}
      onSettingsChange={onSettingsChange}
      onSave={() => void save()}
      onReset={() => {
        form.reset()
        setSavedValue(undefined)
      }}
    >
      <Field
        name={name}
        form={form}
        isRequired={settings.isRequired}
        disabled={settings.isFieldDisabled}
        hint={settings.hasHint ? fieldHints[name] : undefined}
        appMessage={getAppMessage(settings)}
      />
    </FormExample>
  )
}

/** One field in a React Hook Form form. */
export function ReactHookFormExample<TName extends ExampleFieldName>({
  name,
  Field
}: ReactHookFormExampleProps<TName>) {
  const [settings, setSettings] = useState(initialSettings)

  // A form reads its starting values once, so changing them starts a new one.
  return (
    <ExampleForm
      key={String(settings.hasStartingValue)}
      name={name}
      Field={Field}
      settings={settings}
      onSettingsChange={setSettings}
    />
  )
}
