import { Button, Subtitle2, Text } from "@fluentui/react-components"
import { useId, type ReactNode } from "react"
import { describeValue, exampleFieldNames, type ExampleFieldName, type StartingValues } from "./exampleFields.js"
import type { FieldState } from "./fieldStates.js"
import { useFormControlsPlaygroundStyles } from "./FormControlsPlayground.styles.js"

/** One state, with the choices that apply to every form on the page. */
export type PlaygroundOptions = FieldState & { isRequired: boolean; hasHints: boolean }

type PlaygroundFormProps = {
  id?: string
  title: string
  saved: StartingValues | undefined
  renderField: (name: ExampleFieldName) => ReactNode
  onSave: () => void
  onReset: () => void
}

/** Every control in one form, all in the same state. */
export function PlaygroundForm({ id, title, saved, renderField, onSave, onReset }: PlaygroundFormProps) {
  const classes = useFormControlsPlaygroundStyles()
  const titleId = useId()

  return (
    <form
      id={id}
      noValidate
      aria-labelledby={titleId}
      className={classes.state}
      onSubmit={(event) => {
        event.preventDefault()
        onSave()
      }}
    >
      <Subtitle2 as="h2" id={titleId}>
        {title}
      </Subtitle2>
      {exampleFieldNames.map((name) => (
        <div key={name} className={classes.field}>
          {renderField(name)}
        </div>
      ))}
      <div className={classes.actions}>
        <Button type="submit" appearance="primary">
          Save
        </Button>
        <Button onClick={onReset}>Reset</Button>
      </div>
      <output className={classes.saved}>
        {saved ? (
          exampleFieldNames.map((name) => (
            <Text key={name} size={200}>
              {`${name}: ${describeValue(saved[name])}`}
            </Text>
          ))
        ) : (
          <Text size={200}>Nothing saved yet</Text>
        )}
      </output>
    </form>
  )
}
