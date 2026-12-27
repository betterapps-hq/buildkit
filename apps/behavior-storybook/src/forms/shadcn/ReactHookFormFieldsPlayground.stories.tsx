import type { Meta, StoryObj } from "@storybook/react-vite"
import { checkPlayground } from "./checkPlayground.js"
import { FieldPlayground } from "./FieldPlayground.js"
import { PackagedReactHookFormField } from "./PackagedReactHookFormField.js"
import type { PlaygroundOptions } from "./PlaygroundForm.js"
import { ReactHookFormPlayground } from "./ReactHookFormPlayground.js"

function ReactHookFormFields(options: PlaygroundOptions) {
  return <ReactHookFormPlayground {...options} Field={PackagedReactHookFormField} />
}

const meta = {
  title: "shadcn/shadcn-react-hook-form",
  component: FieldPlayground,
  // Several forms side by side need more room than the example frame has.
  parameters: { a11y: { test: "error" }, buildkitDocumentation: true, controls: { disable: true } }
} satisfies Meta<typeof FieldPlayground>

export default meta

export const Playground: StoryObj<typeof meta> = {
  args: { title: "React Hook Form fields in every state", libraries: { "React Hook Form": ReactHookFormFields } },
  play: checkPlayground()
}
