import { Field, FieldLabel } from "@buildkitgg/shadcn/field"
import { NativeSelect, NativeSelectOption } from "@buildkitgg/shadcn/native-select"
import { useId, useState } from "react"
import { fieldStates } from "./fieldStates.js"
import { ReactHookFormPlayground } from "./ReactHookFormPlayground.js"
import { SwitchSetting } from "./SwitchSetting.js"
import { TanstackFormPlayground } from "./TanstackFormPlayground.js"
import "./forms.css"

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
  const libraryId = useId()
  const [library, setLibrary] = useState<FormLibrary>("React Hook Form")
  const [isRequired, setIsRequired] = useState(true)
  const [hasHints, setHasHints] = useState(true)
  const Playground = playgrounds[library]

  return (
    <main className="bk-form-playground">
      <h1>Form controls in every state</h1>
      <div className="bk-form-options">
        <Field>
          <FieldLabel htmlFor={libraryId}>Form library</FieldLabel>
          <NativeSelect
            id={libraryId}
            value={library}
            onChange={(event) => {
              if (isFormLibrary(event.target.value)) {
                setLibrary(event.target.value)
              }
            }}
          >
            {Object.keys(playgrounds).map((name) => (
              <NativeSelectOption key={name} value={name}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <SwitchSetting label="Require every field" isOn={isRequired} onChange={setIsRequired} />
        <SwitchSetting label="Show hints" isOn={hasHints} onChange={setHasHints} />
      </div>
      <div className="bk-form-states">
        {fieldStates.map((state) => (
          <Playground key={state.title} {...state} isRequired={isRequired} hasHints={hasHints} />
        ))}
      </div>
    </main>
  )
}
