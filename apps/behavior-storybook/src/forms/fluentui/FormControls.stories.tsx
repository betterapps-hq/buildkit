import type { Meta, StoryObj } from "@storybook/react-vite"
import { checkField } from "../checkField.js"
import type { ExampleFieldName } from "./exampleFields.js"
import { fieldChecks } from "./fieldChecks.js"
import { appMessage } from "./FormExample.js"
import { ReactHookFormExample } from "./ReactHookFormExample.js"
import { TanstackFormExample } from "./TanstackFormExample.js"

const meta = {
  title: "Fluent UI/fluentui-form-controls",
  // These stories run as browser tests, so an accessibility problem fails them.
  parameters: { a11y: { test: "error" }, controls: { disable: true } }
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

function reactHookFormStory(name: ExampleFieldName): Story {
  return {
    render: () => <ReactHookFormExample name={name} />,
    play: checkField(fieldChecks[name], { canDisableForm: true, appMessage })
  }
}

function tanstackFormStory(name: ExampleFieldName): Story {
  return {
    render: () => <TanstackFormExample name={name} />,
    play: checkField(fieldChecks[name], { canDisableForm: false, appMessage })
  }
}

export const ComboboxInReactHookForm: Story = {
  ...reactHookFormStory("combobox"),
  name: "Combobox in React Hook Form"
}

export const ComboboxInTanstackForm: Story = {
  ...tanstackFormStory("combobox"),
  name: "Combobox in TanStack Form"
}

export const DatePickerInReactHookForm: Story = {
  ...reactHookFormStory("datePicker"),
  name: "Date picker in React Hook Form"
}

export const DatePickerInTanstackForm: Story = {
  ...tanstackFormStory("datePicker"),
  name: "Date picker in TanStack Form"
}

export const RadioGroupInReactHookForm: Story = {
  ...reactHookFormStory("radioGroup"),
  name: "Radio group in React Hook Form"
}

export const RadioGroupInTanstackForm: Story = {
  ...tanstackFormStory("radioGroup"),
  name: "Radio group in TanStack Form"
}

export const RatingInReactHookForm: Story = {
  ...reactHookFormStory("rating"),
  name: "Rating in React Hook Form"
}

export const RatingInTanstackForm: Story = {
  ...tanstackFormStory("rating"),
  name: "Rating in TanStack Form"
}

export const TimePickerInReactHookForm: Story = {
  ...reactHookFormStory("timePicker"),
  name: "Time picker in React Hook Form"
}

export const TimePickerInTanstackForm: Story = {
  ...tanstackFormStory("timePicker"),
  name: "Time picker in TanStack Form"
}
