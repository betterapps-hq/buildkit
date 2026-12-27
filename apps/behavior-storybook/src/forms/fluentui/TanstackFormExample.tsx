import { useState, type ComponentType } from "react"
import { initialSettings, refusedMessage, type FormSettings } from "../formSettings.js"
import { useTanstackExampleForm, type TanstackExampleForm } from "../useTanstackExampleForm.js"
import {
  describeValue,
  fieldHints,
  filledValues,
  type ExampleFieldName,
  type ExampleFieldProps,
  type StartingValues
} from "./exampleFields.js"
import { FormExample, getAppMessage } from "./FormExample.js"

type TanstackFormExampleProps<TName extends ExampleFieldName> = {
  name: TName
  Field: ComponentType<ExampleFieldProps<TanstackExampleForm<StartingValues>, TName>>
  hasErrorHandling?: boolean
}

type ExampleFormProps<TName extends ExampleFieldName> = TanstackFormExampleProps<TName> & {
  settings: FormSettings
  onSettingsChange: (settings: FormSettings) => void
}

const noValues: StartingValues = {}

function ExampleForm<TName extends ExampleFieldName>({
  name,
  Field,
  hasErrorHandling,
  settings,
  onSettingsChange
}: ExampleFormProps<TName>) {
  const [savedValue, setSavedValue] = useState<string>()

  const form = useTanstackExampleForm({
    startingValues: settings.hasStartingValue ? filledValues : noValues,
    getServerErrors: () => (settings.isSaveRefused ? { [name]: refusedMessage } : undefined),
    onSave: (values) => setSavedValue(describeValue(values[name])),
    hasErrorHandling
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

/** One field in a TanStack Form form. */
export function TanstackFormExample<TName extends ExampleFieldName>(props: TanstackFormExampleProps<TName>) {
  const [settings, setSettings] = useState(initialSettings)

  // A form reads its starting values once, so changing them starts a new one.
  return (
    <ExampleForm
      key={String(settings.hasStartingValue)}
      {...props}
      settings={settings}
      onSettingsChange={setSettings}
    />
  )
}
