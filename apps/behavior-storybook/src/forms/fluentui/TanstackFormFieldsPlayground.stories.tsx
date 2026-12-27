import type { Meta, StoryObj } from "@storybook/react-vite"
import { accessibilityCheck } from "./accessibilityCheck.js"
import { checkPlayground } from "./checkPlayground.js"
import { exampleFieldNames } from "./exampleFields.js"
import { FieldPlayground } from "./FieldPlayground.js"
import { PackagedTanstackFormField } from "./PackagedTanstackFormField.js"
import type { PlaygroundOptions } from "./PlaygroundForm.js"
import { TanstackFormPlayground } from "./TanstackFormPlayground.js"

function TanstackFormFields(options: PlaygroundOptions) {
  return (
    <TanstackFormPlayground
      {...options}
      names={exampleFieldNames}
      Field={PackagedTanstackFormField}
      hasErrorHandling={false}
    />
  )
}

const meta = {
  title: "Fluent UI/fluentui-tanstack-form",
  component: FieldPlayground,
  // Several forms side by side need more room than the example frame has.
  parameters: { a11y: accessibilityCheck, buildkitDocumentation: true, controls: { disable: true } }
} satisfies Meta<typeof FieldPlayground>

export default meta

export const Playground: StoryObj<typeof meta> = {
  args: { title: "TanStack Form fields in every state", libraries: { "TanStack Form": TanstackFormFields } },
  play: checkPlayground({ names: exampleFieldNames })
}
