import type { Meta, StoryObj } from "@storybook/react-vite"
import { checkPlayground } from "./checkPlayground.js"
import { FieldPlayground } from "./FieldPlayground.js"
import type { PlaygroundOptions } from "./PlaygroundForm.js"
import { ReactHookFormField } from "./ReactHookFormField.js"
import { ReactHookFormPlayground } from "./ReactHookFormPlayground.js"
import { TanstackFormField } from "./TanstackFormField.js"
import { TanstackFormPlayground } from "./TanstackFormPlayground.js"

const libraries = {
  "React Hook Form": (options: PlaygroundOptions) => (
    <ReactHookFormPlayground {...options} Field={ReactHookFormField} />
  ),
  "TanStack Form": (options: PlaygroundOptions) => <TanstackFormPlayground {...options} Field={TanstackFormField} />
}

const meta = {
  title: "shadcn/shadcn-form-controls",
  component: FieldPlayground,
  // Several forms side by side need more room than the example frame has.
  parameters: { a11y: { test: "error" }, buildkitDocumentation: true, controls: { disable: true } }
} satisfies Meta<typeof FieldPlayground>

export default meta

export const Playground: StoryObj<typeof meta> = {
  args: { title: "Form controls in every state", libraries },
  play: checkPlayground(Object.keys(libraries))
}
