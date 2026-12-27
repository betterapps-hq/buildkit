import { FluentProvider, Switch, webLightTheme } from "@fluentui/react-components"
import { useState, type ComponentType } from "react"
import { saveFailsLabel, type MemberFormProps } from "../memberForm.js"
import { useFormExampleStyles } from "./FormExample.styles.js"

/** A whole form, with a switch that makes its saves fail. */
export function MemberFormExample({ MemberForm }: { MemberForm: ComponentType<MemberFormProps> }) {
  const [isSaveFailing, setIsSaveFailing] = useState(false)
  const classes = useFormExampleStyles()

  return (
    <FluentProvider theme={webLightTheme} className={classes.layout}>
      <MemberForm isSaveFailing={isSaveFailing} />
      <fieldset aria-label="Try it with" className={classes.settings}>
        <Switch label={saveFailsLabel} checked={isSaveFailing} onChange={(_, data) => setIsSaveFailing(data.checked)} />
      </fieldset>
    </FluentProvider>
  )
}
