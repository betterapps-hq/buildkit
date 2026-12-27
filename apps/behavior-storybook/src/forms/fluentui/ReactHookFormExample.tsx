import { useState } from "react"
import { useForm } from "react-hook-form"
import { initialSettings, refusedMessage, type FormSettings } from "../formSettings.js"
import { describeValue, fieldHints, filledValues, type ExampleFieldName, type StartingValues } from "./exampleFields.js"
import { FormExample, getAppMessage } from "./FormExample.js"
import { ReactHookFormField } from "./ReactHookFormField.js"

type ReactHookFormExampleProps = { name: ExampleFieldName }

type ExampleFormProps = ReactHookFormExampleProps & {
  settings: FormSettings
  onSettingsChange: (settings: FormSettings) => void
}

function ExampleForm({ name, settings, onSettingsChange }: ExampleFormProps) {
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
      <ReactHookFormField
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

/** One control in a React Hook Form form. */
export function ReactHookFormExample({ name }: ReactHookFormExampleProps) {
  const [settings, setSettings] = useState(initialSettings)

  // A form reads its starting values once, so changing them starts a new one.
  return (
    <ExampleForm
      key={String(settings.hasStartingValue)}
      name={name}
      settings={settings}
      onSettingsChange={setSettings}
    />
  )
}
