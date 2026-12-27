import { Button } from "@buildkitgg/shadcn/button"
import { Fragment, useId, type ReactNode } from "react"
import { describeValue, exampleFieldNames, type ExampleFieldName, type StartingValues } from "./exampleFields.js"
import type { FieldState } from "./fieldStates.js"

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
  const titleId = useId()

  return (
    <form
      id={id}
      noValidate
      aria-labelledby={titleId}
      className="bk-form"
      onSubmit={(event) => {
        event.preventDefault()
        onSave()
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {exampleFieldNames.map((name) => (
        <Fragment key={name}>{renderField(name)}</Fragment>
      ))}
      <div className="bk-form-actions">
        <Button type="submit">Save</Button>
        <Button type="button" variant="outline" onClick={onReset}>
          Reset
        </Button>
      </div>
      <output className="bk-form-saved">
        {saved
          ? exampleFieldNames.map((name) => <span key={name}>{`${name}: ${describeValue(saved[name])}`}</span>)
          : "Nothing saved yet"}
      </output>
    </form>
  )
}
