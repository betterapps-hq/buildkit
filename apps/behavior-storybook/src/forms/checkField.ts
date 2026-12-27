import type { StoryContext } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"
import { refusedMessage, settingLabels, type FormSettingName } from "./formSettings.js"

export type FieldActions = Pick<StoryContext, "canvas" | "canvasElement" | "userEvent"> & {
  /** The part of the control that takes focus. */
  control: HTMLElement
}

/** What to do with one control, and what its form should hold afterwards, as text. */
export type FieldCheck = {
  role: string
  label: string
  /** The control's accessible name, if that's more than its label. */
  name?: RegExp
  hint: string
  requiredMessage: string
  /** False for a role that has no required state, such as a button. */
  isRequiredAnnounced?: boolean
  filled: string
  /** Checks that the control shows its starting value. */
  expectFilled: (actions: FieldActions) => Promise<void>
  /** What opens when the control is clicked, if its choices are in a popup. */
  popupRole?: "dialog" | "listbox"
  /** Makes a change that leaves the field with a value, starting from an empty one. */
  edit: (actions: FieldActions) => Promise<void>
  edited: string
  /** Empties a filled field. Some controls, such as radio buttons, can't be emptied. */
  clear?: (actions: FieldActions) => Promise<void>
  cleared?: string
}

const requiredSelector = "[required], [aria-required='true']"

const disabledSelector = ":disabled, [aria-disabled='true']"

const chosenSelector = ":checked, [aria-checked='true'], [aria-pressed='true']"

/** Lists and calendars open outside the story's own element. */
export const inPage = ({ canvasElement }: Pick<FieldActions, "canvasElement">) =>
  within(canvasElement.ownerDocument.body)

export const clearText = async ({ control, userEvent }: FieldActions) => {
  await userEvent.clear(control)
}

export const typeText =
  (text: string) =>
  async ({ control, userEvent }: FieldActions) => {
    await userEvent.type(control, text)
  }

export const clickInside =
  (role: "button" | "radio", name: string) =>
  async ({ canvas, userEvent }: FieldActions) => {
    await userEvent.click(canvas.getByRole(role, { name }))
  }

type CheckFieldOptions = {
  canDisableForm: boolean
  /** The app's own message, for a field that can show one in place of an error. */
  appMessage?: string
}

/** Takes one field through everything a form can ask of it. */
export function checkField(check: FieldCheck, { canDisableForm, appMessage }: CheckFieldOptions) {
  return async ({ canvas, canvasElement, step, userEvent }: StoryContext) => {
    const { role, label, name = label, hint, requiredMessage, isRequiredAnnounced = true, popupRole } = check

    // The whole control, which the field names and describes. For radio buttons that's the group.
    const getLabelled = () => canvas.getByRole(role, { name })

    const getControl = () => {
      const labelled = getLabelled()

      if (!labelled.matches("[role='radiogroup'], [role='group']")) {
        return labelled
      }

      const items = within(labelled).queryAllByRole(role === "group" ? "button" : "radio")

      return items.find((item) => item.matches(chosenSelector)) ?? items[0] ?? labelled
    }

    const actions = () => ({ canvas, canvasElement, userEvent, control: getControl() })
    const press = (button: string) => userEvent.click(canvas.getByRole("button", { name: button }))

    const toggle = (setting: FormSettingName) =>
      userEvent.click(canvas.getByRole("switch", { name: settingLabels[setting] }))

    const toggleMessages = async () => {
      await toggle("hasHint")

      if (appMessage) {
        await toggle("hasAppMessage")
      }
    }

    const expectDescription = (...messages: (string | undefined)[]) =>
      waitFor(() => expect(getLabelled()).toHaveAccessibleDescription(messages.filter(Boolean).join(" ")))

    const expectSaved = (text: string) => waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent(text))

    await step("Shows its label, and marks and announces that it's required", async () => {
      const labelElement = canvas.getByText(label, { selector: "label, label *" }).closest("label")
      await expect(labelElement).toHaveTextContent(/\*$/)
      await expect(getLabelled().matches(requiredSelector)).toBe(isRequiredAnnounced)
      await toggle("isRequired")
      await expect(labelElement).not.toHaveTextContent("*")
      await expect(getLabelled().matches(requiredSelector)).toBe(false)
      await toggle("isRequired")
    })

    await step("Shows its messages below, and describes the control with them", async () => {
      await toggleMessages()
      await expect(canvas.getByText(hint)).toBeVisible()
      await expectDescription(appMessage, hint)

      await toggle("hasStartingValue")
      await press("Save")
      await expectDescription(requiredMessage, hint)
      await expect(getLabelled()).toBeInvalid()

      await press("Reset")
      await expectDescription(appMessage, hint)
      await toggleMessages()
      await toggle("hasStartingValue")
    })

    await step("Shows and saves its starting value", async () => {
      await check.expectFilled(actions())
      await press("Save")
      await expectSaved(check.filled)
    })

    await step("Shows an error and takes focus when saved empty", async () => {
      await toggle("hasStartingValue")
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

    if (popupRole) {
      await step("Doesn't show an error while someone is choosing", async () => {
        await userEvent.click(getControl())
        await waitFor(() => expect(inPage({ canvasElement }).getByRole(popupRole)).toBeVisible())
        await userEvent.keyboard("{ArrowDown}")
        await expect(canvas.queryByText(requiredMessage)).not.toBeInTheDocument()
        await userEvent.keyboard("{Escape}")
        await waitFor(() => expect(inPage({ canvasElement }).queryByRole(popupRole)).not.toBeInTheDocument())
        await waitFor(() => expect(getControl()).toHaveFocus())
        await press("Reset")
      })
    }

    await step("Shows the error on leaving, and clears it while editing", async () => {
      getControl().focus()
      await userEvent.click(canvas.getByText("Saved value"))
      await expect(await canvas.findByText(requiredMessage)).toBeVisible()
      await check.edit(actions())
      await waitFor(() => expect(canvas.queryByText(requiredMessage)).not.toBeInTheDocument())

      if (popupRole) {
        await waitFor(() => expect(getControl()).toHaveFocus())
      }
    })

    await step("Saves an edit", async () => {
      await press("Save")
      await expectSaved(check.edited)
    })

    await toggle("hasStartingValue")

    if (check.clear && check.cleared !== undefined) {
      const { clear, cleared } = check

      await step("Saves an empty value when it's optional", async () => {
        await toggle("isRequired")
        await clear(actions())
        await press("Save")
        await expectSaved(cleared)
        await toggle("isRequired")
      })
    }

    await step("Goes back to its starting value on reset", async () => {
      await press("Reset")
      await check.expectFilled(actions())
      await press("Save")
      await expectSaved(check.filled)
    })

    await step("Shows a server's error and takes focus, until edited", async () => {
      await toggle("isSaveRefused")
      await press("Save")
      await expect(await canvas.findByText(refusedMessage)).toBeVisible()
      await waitFor(() => expect(getControl()).toHaveFocus())
      await (check.clear ?? check.edit)(actions())
      await waitFor(() => expect(canvas.queryByText(refusedMessage)).not.toBeInTheDocument())
      await toggle("isSaveRefused")
      await press("Reset")
    })

    await step("Keeps its value while disabled", async () => {
      await toggle("isFieldDisabled")
      await expect(getControl().matches(disabledSelector)).toBe(true)
      await press("Save")
      await expectSaved(check.filled)
      await toggle("isFieldDisabled")
      await expect(getControl().matches(disabledSelector)).toBe(false)
    })

    if (canDisableForm) {
      await step("Is disabled with the whole form", async () => {
        await toggle("isFormDisabled")
        await expect(getControl().matches(disabledSelector)).toBe(true)
        await toggle("isFormDisabled")
      })
    }
  }
}
