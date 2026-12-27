import { Field, FluentProvider, Radio, RadioGroup, Switch, Title2, webLightTheme } from "@fluentui/react-components"
import { useState, type ComponentType } from "react"
import { useFieldPlaygroundStyles } from "./FieldPlayground.styles.js"
import { fieldStates } from "./fieldStates.js"
import type { PlaygroundOptions } from "./PlaygroundForm.js"

export type FieldPlaygroundProps = {
  title: string
  /** A form in each library, by the library's name. With only one, there's nothing to choose between. */
  libraries: { [name: string]: ComponentType<PlaygroundOptions> }
}

/** Every field in every state. */
export function FieldPlayground({ title, libraries }: FieldPlaygroundProps) {
  const classes = useFieldPlaygroundStyles()
  const libraryNames = Object.keys(libraries)
  const [library = "", setLibrary] = useState(libraryNames[0])
  const [isRequired, setIsRequired] = useState(true)
  const [hasHints, setHasHints] = useState(true)
  const Form = libraries[library]

  return (
    <FluentProvider theme={webLightTheme}>
      <main className={classes.root}>
        <Title2 as="h1">{title}</Title2>
        <div className={classes.options}>
          {libraryNames.length > 1 && (
            <Field label="Form library">
              <RadioGroup layout="horizontal" value={library} onChange={(_, data) => setLibrary(data.value)}>
                {libraryNames.map((name) => (
                  <Radio key={name} value={name} label={name} />
                ))}
              </RadioGroup>
            </Field>
          )}
          <Switch
            label="Require every field"
            checked={isRequired}
            onChange={(_, data) => setIsRequired(data.checked)}
          />
          <Switch label="Show hints" checked={hasHints} onChange={(_, data) => setHasHints(data.checked)} />
        </div>
        <div className={classes.states}>
          {Form &&
            fieldStates.map((state) => (
              <Form key={`${library} ${state.title}`} {...state} isRequired={isRequired} hasHints={hasHints} />
            ))}
        </div>
      </main>
    </FluentProvider>
  )
}
