import { useState } from "react"
import { initialSettings, refusedMessage, type FormSettings } from "../formSettings.js"
import { useTanstackExampleForm } from "../useTanstackExampleForm.js"
import { describeValue, fieldHints, filledValues, type ExampleFieldName, type StartingValues } from "./exampleFields.js"
import { FormExample, getAppMessage } from "./FormExample.js"
import { TanstackFormField } from "./TanstackFormField.js"

type TanstackFormExampleProps = { name: ExampleFieldName }

type ExampleFormProps = TanstackFormExampleProps & {
  settings: FormSettings
  onSettingsChange: (settings: FormSettings) => void
}

const noValues: StartingValues = {}

function ExampleForm({ name, settings, onSettingsChange }: ExampleFormProps) {
  const [savedValue, setSavedValue] = useState<string>()

  const form = useTanstackExampleForm({
    startingValues: settings.hasStartingValue ? filledValues : noValues,
    getServerErrors: () => (settings.isSaveRefused ? { [name]: refusedMessage } : undefined),
    onSave: (values) => setSavedValue(describeValue(values[name]))
  })

  return (
    <FormExample
      id={form.formId}
      settings={settings}
      settingNames={["hasStartingValue", "isRequired", "hasHint", "hasAppMessage", "isFieldDisabled", "isSaveRefused"]}
      savedValue={savedValue}
      onSettingsChange={onSettingsChange}
      onSave={() => void form.handleSubmit()}
      onReset={() => {
        form.reset()
        setSavedValue(undefined)
      }}
    >
      <TanstackFormField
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

/** One control in a TanStack Form form. */
export function TanstackFormExample({ name }: TanstackFormExampleProps) {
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
