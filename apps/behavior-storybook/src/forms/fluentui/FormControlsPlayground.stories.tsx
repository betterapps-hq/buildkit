import type { Meta, StoryObj } from "@storybook/react-vite"
import { accessibilityCheck } from "./accessibilityCheck.js"
import { checkPlayground } from "./checkPlayground.js"
import { handConnectedFieldNames } from "./exampleFields.js"
import { FieldPlayground } from "./FieldPlayground.js"
import type { PlaygroundOptions } from "./PlaygroundForm.js"
import { ReactHookFormField } from "./ReactHookFormField.js"
import { ReactHookFormPlayground } from "./ReactHookFormPlayground.js"
import { TanstackFormField } from "./TanstackFormField.js"
import { TanstackFormPlayground } from "./TanstackFormPlayground.js"

const names = handConnectedFieldNames

function ReactHookFormControls(options: PlaygroundOptions) {
  return <ReactHookFormPlayground {...options} names={names} Field={ReactHookFormField} />
}

function TanstackFormControls(options: PlaygroundOptions) {
  return <TanstackFormPlayground {...options} names={names} Field={TanstackFormField} />
}

const libraries = { "React Hook Form": ReactHookFormControls, "TanStack Form": TanstackFormControls }

const meta = {
  title: "Fluent UI/fluentui-form-controls",
  component: FieldPlayground,
  // Several forms side by side need more room than the example frame has.
  parameters: { a11y: accessibilityCheck, buildkitDocumentation: true, controls: { disable: true } }
} satisfies Meta<typeof FieldPlayground>

export default meta

export const Playground: StoryObj<typeof meta> = {
  args: { title: "Form controls in every state", libraries },
  play: checkPlayground({ names, libraries: Object.keys(libraries) })
}
