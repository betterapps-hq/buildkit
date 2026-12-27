import { Field, FieldLabel } from "@buildkitgg/shadcn/field"
import { NativeSelect, NativeSelectOption } from "@buildkitgg/shadcn/native-select"
import { useId, useState, type ComponentType } from "react"
import { fieldStates } from "./fieldStates.js"
import type { PlaygroundOptions } from "./PlaygroundForm.js"
import { SwitchSetting } from "./SwitchSetting.js"
import "./forms.css"

export type FieldPlaygroundProps = {
  title: string
  /** A form in each library, by the library's name. With only one, there's nothing to choose between. */
  libraries: { [name: string]: ComponentType<PlaygroundOptions> }
}

/** Every control in every state. */
export function FieldPlayground({ title, libraries }: FieldPlaygroundProps) {
  const libraryId = useId()
  const libraryNames = Object.keys(libraries)
  const [library = "", setLibrary] = useState(libraryNames[0])
  const [isRequired, setIsRequired] = useState(true)
  const [hasHints, setHasHints] = useState(true)
  const Form = libraries[library]

  return (
    <main className="bk-form-playground">
      <h1>{title}</h1>
      <div className="bk-form-options">
        {libraryNames.length > 1 && (
          <Field>
            <FieldLabel htmlFor={libraryId}>Form library</FieldLabel>
            <NativeSelect id={libraryId} value={library} onChange={(event) => setLibrary(event.target.value)}>
              {libraryNames.map((name) => (
                <NativeSelectOption key={name} value={name}>
                  {name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        )}
        <SwitchSetting label="Require every field" isOn={isRequired} onChange={setIsRequired} />
        <SwitchSetting label="Show hints" isOn={hasHints} onChange={setHasHints} />
      </div>
      <div className="bk-form-states">
        {Form &&
          fieldStates.map((state) => (
            <Form key={`${library} ${state.title}`} {...state} isRequired={isRequired} hasHints={hasHints} />
          ))}
      </div>
    </main>
  )
}
