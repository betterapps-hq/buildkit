import type { StoryContext } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"
import {
  describeValue,
  fieldHints,
  fieldLabels,
  filledValues,
  requiredMessages,
  type ExampleFieldName,
  type ExampleValues
} from "./exampleFields.js"
import { appMessage, refusedMessage } from "./FormExample.js"

type FieldActions = Pick<StoryContext, "canvas" | "canvasElement" | "userEvent"> & { control: HTMLElement }

type FieldCheck = {
  role: string
  /** What the control shows for its starting value, if that's text. */
  startingText?: string
  /** Makes a change that leaves the field with a value, starting from an empty one. */
  edit: (actions: FieldActions) => Promise<void>
  edited: ExampleValues[ExampleFieldName]
  /** Empties a filled field. Radio buttons and ratings can't be emptied. */
  clear?: (actions: FieldActions) => Promise<void>
  cleared?: ExampleValues[ExampleFieldName]
}

/** Lists open outside the story's own element. */
const inPage = ({ canvasElement }: FieldActions) => within(canvasElement.ownerDocument.body)

function isBeside(popup: HTMLElement, control: HTMLElement): boolean {
  const popupBox = popup.getBoundingClientRect()
  const controlBox = control.getBoundingClientRect()
  const gap = Math.max(popupBox.top - controlBox.bottom, controlBox.top - popupBox.bottom)

  return gap < 20 && popupBox.left < controlBox.right && popupBox.right > controlBox.left
}

const clearText = async ({ control, userEvent }: FieldActions) => {
  await userEvent.clear(control)
}

async function chooseOption(actions: FieldActions, name: string) {
  const option = await inPage(actions).findByRole("option", { name })

  // The list opens beside its control, in the control's theme.
  const list = inPage(actions).getByRole("listbox")
  await waitFor(() => expect(isBeside(list, actions.control)).toBe(true))
  await expect(getComputedStyle(list).getPropertyValue("--colorBrandBackground")).not.toBe("")
  await actions.userEvent.click(option)
}

const chooseRadio =
  (name: string) =>
  async ({ canvas, userEvent }: FieldActions) => {
    await userEvent.click(canvas.getByRole("radio", { name }))
  }

const fieldChecks = {
  combobox: {
    role: "combobox",
    startingText: "London",
    edit: async (actions) => {
      await actions.userEvent.type(actions.control, "lis")
      await chooseOption(actions, "Lisbon")
    },
    edited: "lisbon",
    clear: clearText,
    cleared: null
  },
  radioGroup: { role: "radiogroup", edit: chooseRadio("Personal"), edited: "personal" },
  rating: { role: "radiogroup", edit: chooseRadio("5"), edited: 5 },
  timePicker: {
    role: "combobox",
    startingText: "09:00",
    edit: async (actions) => {
      await actions.userEvent.click(actions.control)
      await chooseOption(actions, "10:30")
    },
    edited: new Date(2026, 0, 15, 10, 30),
    clear: clearText,
    cleared: null
  }
} satisfies { [TName in ExampleFieldName]: FieldCheck }

const isRequired = "[required], [aria-required='true']"

type CheckFieldOptions = { name: ExampleFieldName; canDisableForm: boolean }

/** Takes one field through everything a form can ask of it. */
export function checkField({ name, canDisableForm }: CheckFieldOptions) {
  return async ({ canvas, canvasElement, step, userEvent }: StoryContext) => {
    const { role, startingText, edit, edited, clear, cleared }: FieldCheck = fieldChecks[name]
    const requiredMessage = requiredMessages[name]

    // The whole control, which Field names and describes. For radio buttons and ratings that's the group.
    const getLabelled = () => canvas.getByRole(role, { name: fieldLabels[name] })

    const getControl = () => {
      const labelled = getLabelled()
      const radios = within(labelled).queryAllByRole<HTMLInputElement>("radio")

      return radios.find((radio) => radio.checked) ?? radios[0] ?? labelled
    }

    const actions = () => ({ canvas, canvasElement, userEvent, control: getControl() })
    const press = (button: string) => userEvent.click(canvas.getByRole("button", { name: button }))
    const toggle = (setting: string) => userEvent.click(canvas.getByRole("switch", { name: setting }))

    const expectStartingText = async () => {
      if (startingText) {
        await expect(getControl()).toHaveValue(startingText)
      }
    }

    const expectSaved = (text: string) => waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent(text))

    await step("Shows its label, and marks and announces that it's required", async () => {
      const label = canvas.getByText(fieldLabels[name], { selector: "label, label *" }).closest("label")
      await expect(label).toHaveTextContent(`${fieldLabels[name]}*`)
      await expect(getLabelled().matches(isRequired)).toBe(true)
      await toggle("Require a value")
      await expect(label).not.toHaveTextContent("*")
      await expect(getLabelled().matches(isRequired)).toBe(false)
      await toggle("Require a value")
    })

    await step("Shows a hint and the app's own message below, until there's an error", async () => {
      await toggle("Show a hint")
      await toggle("Show a success message")
      await expect(canvas.getByText(appMessage)).toBeVisible()
      await expect(getLabelled()).toHaveAccessibleDescription(`${appMessage} ${fieldHints[name]}`)

      await toggle("Start with a value")
      await press("Save")
      await waitFor(() => expect(getLabelled()).toHaveAccessibleDescription(`${requiredMessage} ${fieldHints[name]}`))
      await expect(getLabelled()).toBeInvalid()
      await expect(canvas.queryByText(appMessage)).not.toBeInTheDocument()

      await press("Reset")
      await waitFor(() => expect(getLabelled()).toHaveAccessibleDescription(`${appMessage} ${fieldHints[name]}`))
      await toggle("Show a hint")
      await toggle("Show a success message")
      await toggle("Start with a value")
    })

    await step("Shows and saves its starting value", async () => {
      await expectStartingText()
      await press("Save")
      await expectSaved(describeValue(filledValues[name]))
    })

    await step("Shows an error and takes focus when saved empty", async () => {
      await toggle("Start with a value")
      await press("Save")
      await expect(await canvas.findByText(requiredMessage)).toBeVisible()
      await waitFor(() => expect(getControl()).toHaveFocus())
      await press("Save")
      await waitFor(() => expect(getControl()).toHaveFocus())
      await expect(canvas.getByRole("status")).toHaveTextContent("Nothing saved yet")
    })

    await step("Clears the error on reset", async () => {
      await press("Reset")
      await waitFor(() => expect(canvas.queryByText(requiredMessage)).not.toBeInTheDocument())
    })

    await step("Shows the error on leaving, and clears it while editing", async () => {
      getControl().focus()
      await userEvent.click(canvas.getByText("Saved value"))
      await expect(await canvas.findByText(requiredMessage)).toBeVisible()
      await edit(actions())
      await waitFor(() => expect(canvas.queryByText(requiredMessage)).not.toBeInTheDocument())
    })

    await step("Saves an edit", async () => {
      await press("Save")
      await expectSaved(describeValue(edited))
    })

    await toggle("Start with a value")

    if (clear && cleared !== undefined) {
      await step("Saves an empty value when it's optional", async () => {
        await toggle("Require a value")
        await clear(actions())
        await press("Save")
        await expectSaved(describeValue(cleared))
        await toggle("Require a value")
      })
    }

    await step("Goes back to its starting value on reset", async () => {
      await press("Reset")
      await expectStartingText()
      await press("Save")
      await expectSaved(describeValue(filledValues[name]))
    })

    await step("Shows a server's error and takes focus, until edited", async () => {
      await toggle("Make the server refuse saves")
      await press("Save")
      await expect(await canvas.findByText(refusedMessage)).toBeVisible()
      await waitFor(() => expect(getControl()).toHaveFocus())
      await (clear ?? edit)(actions())
      await waitFor(() => expect(canvas.queryByText(refusedMessage)).not.toBeInTheDocument())
      await toggle("Make the server refuse saves")
      await press("Reset")
    })

    await step("Keeps its value while disabled", async () => {
      await toggle("Disable the field")
      await expect(getControl()).toBeDisabled()
      await press("Save")
      await expectSaved(describeValue(filledValues[name]))
      await toggle("Disable the field")
      await expect(getControl()).toBeEnabled()
    })

    if (canDisableForm) {
      await step("Is disabled with the whole form", async () => {
        await toggle("Disable the whole form")
        await expect(getControl()).toBeDisabled()
        await toggle("Disable the whole form")
      })
    }
  }
}
