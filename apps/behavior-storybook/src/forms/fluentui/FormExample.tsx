import { ExampleResult } from "@buildkitgg/storybook-config/examples"
import { Button, FluentProvider, Switch, webLightTheme } from "@fluentui/react-components"
import type { ReactNode } from "react"
import { settingLabels, type FormSettingName, type FormSettings } from "../formSettings.js"
import type { AppMessage } from "./exampleFields.js"
import { useFormExampleStyles } from "./FormExample.styles.js"

export const appMessage = "Looks good"

/** A message of the app's own, passed the way an app would pass it. */
export function getAppMessage({ hasAppMessage }: FormSettings): AppMessage | undefined {
  return hasAppMessage ? { validationMessage: appMessage, validationState: "success" } : undefined
}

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
  const classes = useFormExampleStyles()

  return (
    <FluentProvider theme={webLightTheme} className={classes.layout}>
      <form
        id={id}
        noValidate
        className={classes.form}
        onSubmit={(event) => {
          event.preventDefault()
          onSave()
        }}
      >
        {children}
        <div className={classes.actions}>
          <Button type="submit" appearance="primary">
            Save
          </Button>
          <Button onClick={onReset}>Reset</Button>
        </div>
        <ExampleResult label="Saved value">{savedValue ?? "Nothing saved yet"}</ExampleResult>
      </form>
      <fieldset aria-label="Try it with" className={classes.settings}>
        {settingNames.map((name) => (
          <Switch
            key={name}
            label={settingLabels[name]}
            checked={settings[name]}
            onChange={(_, data) => onSettingsChange({ ...settings, [name]: data.checked })}
          />
        ))}
      </fieldset>
    </FluentProvider>
  )
}
