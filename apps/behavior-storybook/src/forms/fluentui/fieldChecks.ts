import { expect, fireEvent, waitFor } from "storybook/test"
import { clearText, clickInside, inPage, typeText, type FieldActions, type FieldCheck } from "../checkField.js"
import {
  describeValue,
  fieldHints,
  fieldLabels,
  filledValues,
  requiredMessages,
  type ExampleFieldName
} from "./exampleFields.js"

function isBeside(popup: HTMLElement, control: HTMLElement): boolean {
  const popupBox = popup.getBoundingClientRect()
  const controlBox = control.getBoundingClientRect()
  const gap = Math.max(popupBox.top - controlBox.bottom, controlBox.top - popupBox.bottom)

  return gap < 20 && popupBox.left < controlBox.right && popupBox.right > controlBox.left
}

async function chooseOption(actions: FieldActions, name: string) {
  const option = await inPage(actions).findByRole("option", { name })

  // The list opens beside its control, in the control's theme.
  const list = inPage(actions).getByRole("listbox")
  await waitFor(() => expect(isBeside(list, actions.control)).toBe(true))
  await expect(getComputedStyle(list).getPropertyValue("--colorBrandBackground")).not.toBe("")
  await actions.userEvent.click(option)
}

const getFieldText = (name: ExampleFieldName) => ({
  label: fieldLabels[name],
  hint: fieldHints[name],
  requiredMessage: requiredMessages[name],
  filled: describeValue(filledValues[name])
})

const expectText =
  (text: string) =>
  async ({ control }: FieldActions) => {
    await expect(control).toHaveValue(text)
  }

const expectChecked = async ({ control }: FieldActions) => {
  await expect(control).toBeChecked()
}

const click = async ({ control, userEvent }: FieldActions) => {
  await userEvent.click(control)
}

const clearTextAndLeave = async ({ control, userEvent }: FieldActions) => {
  await userEvent.clear(control)
  await userEvent.tab()
}

// The arrow keys that a test can send don't move a slider, so this sets it as dragging would.
const moveSlider =
  (value: string) =>
  async ({ control }: FieldActions) => {
    await fireEvent.change(control, { target: { value } })
  }

export const fieldChecks = {
  checkbox: {
    ...getFieldText("checkbox"),
    role: "checkbox",
    expectFilled: expectChecked,
    edit: click,
    edited: describeValue(true),
    clear: click,
    cleared: describeValue(false)
  },
  combobox: {
    ...getFieldText("combobox"),
    role: "combobox",
    popupRole: "listbox",
    expectFilled: expectText("London"),
    edit: async (actions) => {
      await actions.userEvent.type(actions.control, "lis")
      await chooseOption(actions, "Lisbon")
    },
    edited: describeValue("lisbon"),
    clear: clearText,
    cleared: describeValue(null)
  },
  datePicker: {
    ...getFieldText("datePicker"),
    role: "combobox",
    popupRole: "dialog",
    expectFilled: expectText("15 January 2026"),
    edit: async (actions) => {
      await actions.userEvent.click(actions.control)
      await actions.userEvent.click(await inPage(actions).findByRole("button", { name: "20, January, 2026" }))
    },
    edited: describeValue(new Date(2026, 0, 20))
  },
  dropdown: {
    ...getFieldText("dropdown"),
    role: "combobox",
    popupRole: "listbox",
    expectFilled: async ({ control }) => {
      await expect(control).toHaveTextContent("Editor")
    },
    edit: async (actions) => {
      await actions.userEvent.click(actions.control)
      await chooseOption(actions, "Viewer")
    },
    edited: describeValue("viewer"),
    clear: async ({ canvas, userEvent }) => {
      await userEvent.click(canvas.getByRole("button", { name: /Clear/ }))
    },
    cleared: describeValue(null)
  },
  input: {
    ...getFieldText("input"),
    role: "textbox",
    expectFilled: expectText("Ada Lovelace"),
    edit: typeText("Grace"),
    edited: describeValue("Grace"),
    clear: clearText,
    cleared: describeValue("")
  },
  radioGroup: {
    ...getFieldText("radioGroup"),
    role: "radiogroup",
    expectFilled: expectChecked,
    edit: clickInside("radio", "Personal"),
    edited: describeValue("personal")
  },
  rating: {
    ...getFieldText("rating"),
    role: "radiogroup",
    expectFilled: expectChecked,
    edit: clickInside("radio", "5"),
    edited: describeValue(5)
  },
  slider: {
    ...getFieldText("slider"),
    role: "slider",
    expectFilled: expectText("40"),
    edit: moveSlider("65"),
    edited: describeValue(65),
    clear: moveSlider("0"),
    cleared: describeValue(0)
  },
  spinButton: {
    ...getFieldText("spinButton"),
    role: "spinbutton",
    expectFilled: expectText("3"),
    edit: typeText("12{Tab}"),
    edited: describeValue(12),
    clear: clearTextAndLeave,
    cleared: describeValue(null)
  },
  switch: {
    ...getFieldText("switch"),
    role: "switch",
    expectFilled: expectChecked,
    edit: click,
    edited: describeValue(true),
    clear: click,
    cleared: describeValue(false)
  },
  tagPicker: {
    ...getFieldText("tagPicker"),
    role: "combobox",
    popupRole: "listbox",
    expectFilled: async ({ canvas }) => {
      await expect(canvas.getByRole("option", { name: "Design" })).toBeVisible()
    },
    edit: async (actions) => {
      await actions.userEvent.type(actions.control, "res")
      await chooseOption(actions, "Research")
    },
    edited: describeValue(["research"]),
    clear: async ({ canvas, userEvent }) => {
      await userEvent.click(canvas.getByRole("option", { name: "Design" }))
    },
    cleared: describeValue([])
  },
  textarea: {
    ...getFieldText("textarea"),
    role: "textbox",
    expectFilled: expectText("Wrote the first published program."),
    edit: typeText("Wrote a compiler."),
    edited: describeValue("Wrote a compiler."),
    clear: clearText,
    cleared: describeValue("")
  },
  timePicker: {
    ...getFieldText("timePicker"),
    role: "combobox",
    popupRole: "listbox",
    expectFilled: expectText("09:00"),
    edit: async (actions) => {
      await actions.userEvent.click(actions.control)
      await chooseOption(actions, "10:30")
    },
    edited: describeValue(new Date(2026, 0, 15, 10, 30)),
    clear: clearText,
    cleared: describeValue(null)
  }
} satisfies { [TName in ExampleFieldName]: FieldCheck }
