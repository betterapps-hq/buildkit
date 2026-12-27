import type { Meta, StoryObj } from "@storybook/react-vite"
import { accessibilityCheck } from "./accessibilityCheck.js"
import { checkPlayground } from "./checkPlayground.js"
import { exampleFieldNames } from "./exampleFields.js"
import { FieldPlayground } from "./FieldPlayground.js"
import { PackagedReactHookFormField } from "./PackagedReactHookFormField.js"
import type { PlaygroundOptions } from "./PlaygroundForm.js"
import { ReactHookFormPlayground } from "./ReactHookFormPlayground.js"

function ReactHookFormFields(options: PlaygroundOptions) {
  return <ReactHookFormPlayground {...options} names={exampleFieldNames} Field={PackagedReactHookFormField} />
}

const meta = {
  title: "Fluent UI/fluentui-react-hook-form",
  component: FieldPlayground,
  // Several forms side by side need more room than the example frame has.
  parameters: { a11y: accessibilityCheck, buildkitDocumentation: true, controls: { disable: true } }
} satisfies Meta<typeof FieldPlayground>

export default meta

export const Playground: StoryObj<typeof meta> = {
  args: { title: "React Hook Form fields in every state", libraries: { "React Hook Form": ReactHookFormFields } },
  play: checkPlayground({ names: exampleFieldNames })
}
