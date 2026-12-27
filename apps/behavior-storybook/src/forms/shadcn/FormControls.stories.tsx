import type { Meta, StoryObj } from "@storybook/react-vite"
import { checkField } from "../checkField.js"
import type { ExampleFieldName } from "./exampleFields.js"
import { fieldChecks } from "./fieldChecks.js"
import { ReactHookFormExample } from "./ReactHookFormExample.js"
import { ReactHookFormField } from "./ReactHookFormField.js"
import { TanstackFormExample } from "./TanstackFormExample.js"
import { TanstackFormField } from "./TanstackFormField.js"

const meta = {
  title: "shadcn/shadcn-form-controls",
  // These stories run as browser tests, so an accessibility problem fails them.
  parameters: { a11y: { test: "error" }, controls: { disable: true } }
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

function reactHookFormStory(name: ExampleFieldName): Story {
  return {
    render: () => <ReactHookFormExample name={name} Field={ReactHookFormField} />,
    play: checkField(fieldChecks[name], { canDisableForm: true })
  }
}

function tanstackFormStory(name: ExampleFieldName): Story {
  return {
    render: () => <TanstackFormExample name={name} Field={TanstackFormField} />,
    play: checkField(fieldChecks[name], { canDisableForm: false })
  }
}

export const InputInReactHookForm: Story = { ...reactHookFormStory("input"), name: "Input in React Hook Form" }

export const InputInTanstackForm: Story = { ...tanstackFormStory("input"), name: "Input in TanStack Form" }

export const TextareaInReactHookForm: Story = { ...reactHookFormStory("textarea"), name: "Textarea in React Hook Form" }

export const TextareaInTanstackForm: Story = { ...tanstackFormStory("textarea"), name: "Textarea in TanStack Form" }

export const InputOtpInReactHookForm: Story = {
  ...reactHookFormStory("inputOtp"),
  name: "One-time code in React Hook Form"
}

export const InputOtpInTanstackForm: Story = {
  ...tanstackFormStory("inputOtp"),
  name: "One-time code in TanStack Form"
}

export const NativeSelectInReactHookForm: Story = {
  ...reactHookFormStory("nativeSelect"),
  name: "Native select in React Hook Form"
}

export const NativeSelectInTanstackForm: Story = {
  ...tanstackFormStory("nativeSelect"),
  name: "Native select in TanStack Form"
}

export const SelectInReactHookForm: Story = { ...reactHookFormStory("select"), name: "Select in React Hook Form" }

export const SelectInTanstackForm: Story = { ...tanstackFormStory("select"), name: "Select in TanStack Form" }

export const ComboboxInReactHookForm: Story = { ...reactHookFormStory("combobox"), name: "Combobox in React Hook Form" }

export const ComboboxInTanstackForm: Story = { ...tanstackFormStory("combobox"), name: "Combobox in TanStack Form" }

export const ComboboxChipsInReactHookForm: Story = {
  ...reactHookFormStory("comboboxChips"),
  name: "Combobox with chips in React Hook Form"
}

export const ComboboxChipsInTanstackForm: Story = {
  ...tanstackFormStory("comboboxChips"),
  name: "Combobox with chips in TanStack Form"
}

export const DatePickerInReactHookForm: Story = {
  ...reactHookFormStory("datePicker"),
  name: "Date picker in React Hook Form"
}

export const DatePickerInTanstackForm: Story = {
  ...tanstackFormStory("datePicker"),
  name: "Date picker in TanStack Form"
}

export const CheckboxInReactHookForm: Story = { ...reactHookFormStory("checkbox"), name: "Checkbox in React Hook Form" }

export const CheckboxInTanstackForm: Story = { ...tanstackFormStory("checkbox"), name: "Checkbox in TanStack Form" }

export const SwitchInReactHookForm: Story = { ...reactHookFormStory("switch"), name: "Switch in React Hook Form" }

export const SwitchInTanstackForm: Story = { ...tanstackFormStory("switch"), name: "Switch in TanStack Form" }

export const RadioGroupInReactHookForm: Story = {
  ...reactHookFormStory("radioGroup"),
  name: "Radio group in React Hook Form"
}

export const RadioGroupInTanstackForm: Story = {
  ...tanstackFormStory("radioGroup"),
  name: "Radio group in TanStack Form"
}

export const ToggleGroupInReactHookForm: Story = {
  ...reactHookFormStory("toggleGroup"),
  name: "Toggle group in React Hook Form"
}

export const ToggleGroupInTanstackForm: Story = {
  ...tanstackFormStory("toggleGroup"),
  name: "Toggle group in TanStack Form"
}

export const SliderInReactHookForm: Story = { ...reactHookFormStory("slider"), name: "Slider in React Hook Form" }

export const SliderInTanstackForm: Story = { ...tanstackFormStory("slider"), name: "Slider in TanStack Form" }
