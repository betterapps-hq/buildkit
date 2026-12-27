import { Button, Subtitle2, Text } from "@fluentui/react-components"
import { useId, type CSSProperties, type ReactNode } from "react"
import { describeValue, type ExampleFieldName, type StartingValues } from "./exampleFields.js"
import { useFieldPlaygroundStyles } from "./FieldPlayground.styles.js"
import type { FieldState } from "./fieldStates.js"

/** One state, with the choices that apply to every form on the page. */
export type PlaygroundOptions = FieldState & { isRequired: boolean; hasHints: boolean }

type PlaygroundFormProps<TName extends ExampleFieldName> = {
  id?: string
  title: string
  names: readonly TName[]
  saved: StartingValues | undefined
  renderField: (name: TName) => ReactNode
  onSave: () => void
  onReset: () => void
}

/** Every field in one form, all in the same state. */
export function PlaygroundForm<TName extends ExampleFieldName>({
  id,
  title,
  names,
  saved,
  renderField,
  onSave,
  onReset
}: PlaygroundFormProps<TName>) {
  const classes = useFieldPlaygroundStyles()
  const titleId = useId()

  // One for each field, then the title, buttons and result.
  const rows: CSSProperties & { "--state-rows": number } = { "--state-rows": names.length + 3 }

  return (
    <form
      id={id}
      noValidate
      aria-labelledby={titleId}
      className={classes.state}
      style={rows}
      onSubmit={(event) => {
        event.preventDefault()
        onSave()
      }}
    >
      <Subtitle2 as="h2" id={titleId}>
        {title}
      </Subtitle2>
      {names.map((name) => (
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
          names.map((name) => (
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
