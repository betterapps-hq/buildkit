import { useState, type ComponentType } from "react"
import { saveFailsLabel, type MemberFormProps } from "../memberForm.js"
import { SwitchSetting } from "./SwitchSetting.js"
import "./forms.css"

/** A whole form, with a switch that makes its saves fail. */
export function MemberFormExample({ MemberForm }: { MemberForm: ComponentType<MemberFormProps> }) {
  const [isSaveFailing, setIsSaveFailing] = useState(false)

  return (
    <div className="bk-form-example">
      <MemberForm isSaveFailing={isSaveFailing} />
      <fieldset aria-label="Try it with" className="bk-form-settings">
        <SwitchSetting label={saveFailsLabel} isOn={isSaveFailing} onChange={setIsSaveFailing} />
      </fieldset>
    </div>
  )
}
