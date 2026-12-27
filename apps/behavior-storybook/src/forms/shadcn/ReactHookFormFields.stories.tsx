import type { Meta, StoryObj } from "@storybook/react-vite"
import { checkField } from "../checkField.js"
import { checkMemberForm } from "../checkMemberForm.js"
import type { ExampleFieldName } from "./exampleFields.js"
import { fieldChecks } from "./fieldChecks.js"
import { MemberFormExample } from "./MemberFormExample.js"
import { PackagedReactHookFormField } from "./PackagedReactHookFormField.js"
import { ReactHookFormExample } from "./ReactHookFormExample.js"
import { ReactHookFormMemberForm } from "./ReactHookFormMemberForm.js"

const meta = {
  title: "shadcn/shadcn-react-hook-form",
  // These stories run as browser tests, so an accessibility problem fails them.
  parameters: { a11y: { test: "error" }, controls: { disable: true } }
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

function fieldStory(name: ExampleFieldName): Story {
  return {
    render: () => <ReactHookFormExample name={name} Field={PackagedReactHookFormField} />,
    play: checkField(fieldChecks[name], { canDisableForm: true })
  }
}

export const WholeForm: Story = {
  name: "Whole form",
  render: () => <MemberFormExample MemberForm={ReactHookFormMemberForm} />,
  play: checkMemberForm
}

export const Checkbox: Story = { ...fieldStory("checkbox"), name: "Checkbox" }

export const Combobox: Story = { ...fieldStory("combobox"), name: "Combobox" }

export const ComboboxWithSeveralValues: Story = { ...fieldStory("comboboxChips"), name: "Combobox with several values" }

export const DatePicker: Story = { ...fieldStory("datePicker"), name: "Date picker" }

export const Input: Story = { ...fieldStory("input"), name: "Input" }

export const InputOtp: Story = { ...fieldStory("inputOtp"), name: "One-time code" }

export const NativeSelect: Story = { ...fieldStory("nativeSelect"), name: "Native select" }

export const RadioGroup: Story = { ...fieldStory("radioGroup"), name: "Radio group" }

export const Select: Story = { ...fieldStory("select"), name: "Select" }

export const Slider: Story = { ...fieldStory("slider"), name: "Slider" }

export const Switch: Story = { ...fieldStory("switch"), name: "Switch" }

export const Textarea: Story = { ...fieldStory("textarea"), name: "Textarea" }

export const ToggleGroup: Story = { ...fieldStory("toggleGroup"), name: "Toggle group" }
