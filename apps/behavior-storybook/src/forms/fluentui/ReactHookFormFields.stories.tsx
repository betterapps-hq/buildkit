import type { Meta, StoryObj } from "@storybook/react-vite"
import { checkField } from "../checkField.js"
import { checkMemberForm } from "../checkMemberForm.js"
import { accessibilityCheck } from "./accessibilityCheck.js"
import type { ExampleFieldName } from "./exampleFields.js"
import { fieldChecks } from "./fieldChecks.js"
import { appMessage } from "./FormExample.js"
import { MemberFormExample } from "./MemberFormExample.js"
import { PackagedReactHookFormField } from "./PackagedReactHookFormField.js"
import { ReactHookFormExample } from "./ReactHookFormExample.js"
import { ReactHookFormMemberForm } from "./ReactHookFormMemberForm.js"

const meta = {
  title: "Fluent UI/fluentui-react-hook-form",
  parameters: { a11y: accessibilityCheck, controls: { disable: true } }
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

function fieldStory(name: ExampleFieldName): Story {
  return {
    render: () => <ReactHookFormExample name={name} Field={PackagedReactHookFormField} />,
    play: checkField(fieldChecks[name], { canDisableForm: true, appMessage })
  }
}

export const WholeForm: Story = {
  name: "Whole form",
  render: () => <MemberFormExample MemberForm={ReactHookFormMemberForm} />,
  play: checkMemberForm
}

export const Checkbox: Story = { ...fieldStory("checkbox"), name: "Checkbox" }

export const Combobox: Story = { ...fieldStory("combobox"), name: "Combobox" }

export const DatePicker: Story = { ...fieldStory("datePicker"), name: "Date picker" }

export const Dropdown: Story = { ...fieldStory("dropdown"), name: "Dropdown" }

export const Input: Story = { ...fieldStory("input"), name: "Input" }

export const RadioGroup: Story = { ...fieldStory("radioGroup"), name: "Radio group" }

export const Rating: Story = { ...fieldStory("rating"), name: "Rating" }

export const Slider: Story = { ...fieldStory("slider"), name: "Slider" }

export const SpinButton: Story = { ...fieldStory("spinButton"), name: "Spin button" }

export const Switch: Story = { ...fieldStory("switch"), name: "Switch" }

export const TagPicker: Story = { ...fieldStory("tagPicker"), name: "Tag picker" }

export const Textarea: Story = { ...fieldStory("textarea"), name: "Textarea" }

export const TimePicker: Story = { ...fieldStory("timePicker"), name: "Time picker" }
