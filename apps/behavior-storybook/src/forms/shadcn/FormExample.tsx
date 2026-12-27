import { Button } from "@buildkitgg/shadcn/button"
import { ExampleResult } from "@buildkitgg/storybook-config/examples"
import type { ReactNode } from "react"
import type { FormSettingName, FormSettings } from "../formSettings.js"
import { settingLabels } from "../formSettings.js"
import { SwitchSetting } from "./SwitchSetting.js"
import "./forms.css"

type FormExampleProps = {
  id?: string
  settings: FormSettings
  /** Settings this form library supports, in order. */
  settingNames: readonly FormSettingName[]
  savedValue: string | undefined
  children: ReactNode
  onSettingsChange: (settings: FormSettings) => void
  onSave: () => void
  onReset: () => void
}

/** The form around one field, with switches for the situations it has to handle. */
export function FormExample({
  id,
  settings,
  settingNames,
  savedValue,
  children,
  onSettingsChange,
  onSave,
  onReset
}: FormExampleProps) {
  return (
    <div className="bk-form-example">
      <form
        id={id}
        noValidate
        className="bk-form"
        onSubmit={(event) => {
          event.preventDefault()
          onSave()
        }}
      >
        {children}
        <div className="bk-form-actions">
          <Button type="submit">Save</Button>
          <Button type="button" variant="outline" onClick={onReset}>
            Reset
          </Button>
        </div>
        <ExampleResult label="Saved value">{savedValue ?? "Nothing saved yet"}</ExampleResult>
      </form>
      <fieldset aria-label="Try it with" className="bk-form-settings">
        {settingNames.map((name) => (
          <SwitchSetting
            key={name}
            label={settingLabels[name]}
            isOn={settings[name]}
            onChange={(isOn) => onSettingsChange({ ...settings, [name]: isOn })}
          />
        ))}
      </fieldset>
    </div>
  )
}
