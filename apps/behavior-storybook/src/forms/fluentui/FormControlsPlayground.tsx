import { Field, FluentProvider, Radio, RadioGroup, Switch, Title2, webLightTheme } from "@fluentui/react-components"
import { useState } from "react"
import { fieldStates } from "./fieldStates.js"
import { useFormControlsPlaygroundStyles } from "./FormControlsPlayground.styles.js"
import { ReactHookFormPlayground } from "./ReactHookFormPlayground.js"
import { TanstackFormPlayground } from "./TanstackFormPlayground.js"

const playgrounds = {
  "React Hook Form": ReactHookFormPlayground,
  "TanStack Form": TanstackFormPlayground
}

type FormLibrary = keyof typeof playgrounds

function isFormLibrary(value: string): value is FormLibrary {
  return value in playgrounds
}

/** Every control in every state, in either form library. */
export function FormControlsPlayground() {
  const classes = useFormControlsPlaygroundStyles()
  const [library, setLibrary] = useState<FormLibrary>("React Hook Form")
  const [isRequired, setIsRequired] = useState(true)
  const [hasHints, setHasHints] = useState(true)
  const Playground = playgrounds[library]

  return (
    <FluentProvider theme={webLightTheme}>
      <main className={classes.root}>
        <Title2 as="h1">Form controls in every state</Title2>
        <div className={classes.options}>
          <Field label="Form library">
            <RadioGroup
              layout="horizontal"
              value={library}
              onChange={(_, data) => {
                if (isFormLibrary(data.value)) {
                  setLibrary(data.value)
                }
              }}
            >
              {Object.keys(playgrounds).map((name) => (
                <Radio key={name} value={name} label={name} />
              ))}
            </RadioGroup>
          </Field>
          <Switch
            label="Require every field"
            checked={isRequired}
            onChange={(_, data) => setIsRequired(data.checked)}
          />
          <Switch label="Show hints" checked={hasHints} onChange={(_, data) => setHasHints(data.checked)} />
        </div>
        <div className={classes.states}>
          {fieldStates.map((state) => (
            <Playground key={state.title} {...state} isRequired={isRequired} hasHints={hasHints} />
          ))}
        </div>
      </main>
    </FluentProvider>
  )
}
