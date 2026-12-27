import type { Meta, StoryObj } from "@storybook/react-vite"
import { checkField } from "../checkField.js"
import { accessibilityCheck } from "./accessibilityCheck.js"
import type { HandConnectedFieldName } from "./exampleFields.js"
import { fieldChecks } from "./fieldChecks.js"
import { appMessage } from "./FormExample.js"
import { ReactHookFormExample } from "./ReactHookFormExample.js"
import { ReactHookFormField } from "./ReactHookFormField.js"
import { TanstackFormExample } from "./TanstackFormExample.js"
import { TanstackFormField } from "./TanstackFormField.js"

const meta = {
  title: "Fluent UI/fluentui-form-controls",
  parameters: { a11y: accessibilityCheck, controls: { disable: true } }
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

function reactHookFormStory(name: HandConnectedFieldName): Story {
  return {
    render: () => <ReactHookFormExample name={name} Field={ReactHookFormField} />,
    play: checkField(fieldChecks[name], { canDisableForm: true, appMessage })
  }
}

function tanstackFormStory(name: HandConnectedFieldName): Story {
  return {
    render: () => <TanstackFormExample name={name} Field={TanstackFormField} />,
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

export const DropdownInReactHookForm: Story = {
  ...reactHookFormStory("dropdown"),
  name: "Dropdown in React Hook Form"
}

export const DropdownInTanstackForm: Story = {
  ...tanstackFormStory("dropdown"),
  name: "Dropdown in TanStack Form"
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

export const SpinButtonInReactHookForm: Story = {
  ...reactHookFormStory("spinButton"),
  name: "Spin button in React Hook Form"
}

export const SpinButtonInTanstackForm: Story = {
  ...tanstackFormStory("spinButton"),
  name: "Spin button in TanStack Form"
}

export const TagPickerInReactHookForm: Story = {
  ...reactHookFormStory("tagPicker"),
  name: "Tag picker in React Hook Form"
}

export const TagPickerInTanstackForm: Story = {
  ...tanstackFormStory("tagPicker"),
  name: "Tag picker in TanStack Form"
}

export const TimePickerInReactHookForm: Story = {
  ...reactHookFormStory("timePicker"),
  name: "Time picker in React Hook Form"
}

export const TimePickerInTanstackForm: Story = {
  ...tanstackFormStory("timePicker"),
  name: "Time picker in TanStack Form"
}
