import { expect, waitFor } from "storybook/test"
import { clearText, clickInside, inPage, typeText, type FieldActions, type FieldCheck } from "../checkField.js"
import { describeValue, fieldText, filledValues, type ExampleFieldName, type ExampleValues } from "./exampleFields.js"

function getFieldCheck<TName extends ExampleFieldName>(name: TName) {
  return { ...fieldText[name], filled: describeValue(filledValues[name]) }
}

const expectValue =
  (value: string) =>
  async ({ control }: FieldActions) => {
    await expect(control).toHaveValue(value)
  }

const expectText =
  (text: string) =>
  async ({ control }: FieldActions) => {
    await expect(control).toHaveTextContent(text)
  }

const expectChecked = async ({ control }: FieldActions) => {
  await expect(control).toBeChecked()
}

const click = async ({ control, userEvent }: FieldActions) => {
  await userEvent.click(control)
}

const chooseOption = async (actions: FieldActions, name: string) => {
  await actions.userEvent.click(await inPage(actions).findByRole("option", { name }))
}

const chooseDay = async (actions: FieldActions, day: RegExp) => {
  await click(actions)
  await actions.userEvent.click(await inPage(actions).findByRole("button", { name: day }))
}

const pressKeys = async ({ control, userEvent }: FieldActions, keys: string) => {
  control.focus()
  await userEvent.keyboard(keys)
}

/** Chooses 9 January with the keyboard alone, from an empty field, whose calendar opens on the 1st. */
const chooseDayWithKeys = async (actions: FieldActions) => {
  await pressKeys(actions, "{Enter}")
  await waitFor(() => expect(inPage(actions).getByRole("button", { name: /January 1st/ })).toHaveFocus())
  await actions.userEvent.keyboard("{ArrowDown}{ArrowRight}{Enter}")
}

const savedAs = <TName extends ExampleFieldName>(value: ExampleValues[TName]) => describeValue(value)

export const fieldChecks = {
  input: {
    ...getFieldCheck("input"),
    role: "textbox",
    expectFilled: expectValue("Ada"),
    edit: typeText("Grace"),
    edited: savedAs<"input">("Grace"),
    clear: clearText,
    cleared: savedAs<"input">("")
  },
  textarea: {
    ...getFieldCheck("textarea"),
    role: "textbox",
    expectFilled: expectValue("Leave it at the front desk"),
    edit: typeText("Ring twice"),
    edited: savedAs<"textarea">("Ring twice"),
    clear: clearText,
    cleared: savedAs<"textarea">("")
  },
  inputOtp: {
    ...getFieldCheck("inputOtp"),
    role: "textbox",
    expectFilled: expectValue("1234"),
    edit: typeText("5678"),
    edited: savedAs<"inputOtp">("5678"),
    clear: (actions) => pressKeys(actions, "{Backspace}{Backspace}{Backspace}{Backspace}"),
    cleared: savedAs<"inputOtp">("")
  },
  nativeSelect: {
    ...getFieldCheck("nativeSelect"),
    role: "combobox",
    expectFilled: expectValue("canada"),
    edit: ({ control, userEvent }) => userEvent.selectOptions(control, "norway"),
    edited: savedAs<"nativeSelect">("norway"),
    clear: ({ control, userEvent }) => userEvent.selectOptions(control, ""),
    cleared: savedAs<"nativeSelect">("")
  },
  select: {
    ...getFieldCheck("select"),
    role: "combobox",
    popupRole: "listbox",
    expectFilled: expectText("Admin"),
    edit: async (actions) => {
      await click(actions)
      await chooseOption(actions, "Viewer")
    },
    edited: savedAs<"select">("viewer"),
    clear: async (actions) => {
      await click(actions)
      await chooseOption(actions, "None")
    },
    cleared: savedAs<"select">(null)
  },
  combobox: {
    ...getFieldCheck("combobox"),
    role: "combobox",
    popupRole: "listbox",
    expectFilled: expectValue("London"),
    edit: async (actions) => {
      await actions.userEvent.click(actions.canvas.getByRole("button", { name: "Show options" }))
      await actions.userEvent.type(actions.control, "lis")
      await chooseOption(actions, "Lisbon")
    },
    edited: savedAs<"combobox">("lisbon"),
    clear: clearText,
    cleared: savedAs<"combobox">(null)
  },
  comboboxChips: {
    ...getFieldCheck("comboboxChips"),
    role: "combobox",
    popupRole: "listbox",
    expectFilled: async ({ canvas }) => {
      await expect(canvas.getByText("Design")).toBeVisible()
    },
    edit: async (actions) => {
      await actions.userEvent.type(actions.control, "res")
      await chooseOption(actions, "Research")
      await actions.userEvent.keyboard("{Escape}")
    },
    edited: savedAs<"comboboxChips">(["research"]),
    clear: clickInside("button", "Remove Design"),
    cleared: savedAs<"comboboxChips">([])
  },
  datePicker: {
    ...getFieldCheck("datePicker"),
    role: "button",
    popupRole: "dialog",
    // The chosen date comes after the label.
    name: /^Start date/,
    isRequiredAnnounced: false,
    expectFilled: expectText("15 January 2026"),
    edit: chooseDayWithKeys,
    edited: savedAs<"datePicker">(new Date(2026, 0, 9)),
    clear: (actions) => chooseDay(actions, /January 15th/),
    cleared: savedAs<"datePicker">(null)
  },
  checkbox: {
    ...getFieldCheck("checkbox"),
    role: "checkbox",
    expectFilled: expectChecked,
    edit: click,
    edited: savedAs<"checkbox">(true),
    clear: click,
    cleared: savedAs<"checkbox">(false)
  },
  switch: {
    ...getFieldCheck("switch"),
    role: "switch",
    expectFilled: expectChecked,
    edit: click,
    edited: savedAs<"switch">(true),
    clear: click,
    cleared: savedAs<"switch">(false)
  },
  radioGroup: {
    ...getFieldCheck("radioGroup"),
    role: "radiogroup",
    expectFilled: expectChecked,
    edit: clickInside("radio", "Personal"),
    edited: savedAs<"radioGroup">("personal")
  },
  toggleGroup: {
    ...getFieldCheck("toggleGroup"),
    role: "group",
    isRequiredAnnounced: false,
    expectFilled: async ({ control }) => {
      await expect(control).toHaveAttribute("aria-pressed", "true")
    },
    edit: clickInside("button", "Right"),
    edited: savedAs<"toggleGroup">("right"),
    clear: clickInside("button", "Left"),
    cleared: savedAs<"toggleGroup">(null)
  },
  slider: {
    ...getFieldCheck("slider"),
    role: "slider",
    isRequiredAnnounced: false,
    expectFilled: async ({ control }) => {
      await expect(control).toHaveAttribute("aria-valuenow", "40")
    },
    edit: (actions) => pressKeys(actions, "{ArrowRight}"),
    edited: savedAs<"slider">(1),
    clear: (actions) => pressKeys(actions, "{Home}"),
    cleared: savedAs<"slider">(0)
  }
} satisfies { [TName in ExampleFieldName]: FieldCheck }
