import { expect, waitFor } from "storybook/test"
import { clearText, clickInside, inPage, type FieldActions, type FieldCheck } from "../checkField.js"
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

export const fieldChecks = {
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
