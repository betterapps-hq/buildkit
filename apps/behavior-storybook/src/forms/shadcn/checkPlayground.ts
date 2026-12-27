import type { StoryContext } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"
import { fieldText } from "./exampleFields.js"
import { fieldStates } from "./fieldStates.js"

/** Checks every field's messages in every state, and that several forms on a page keep to themselves. */
export function checkPlayground(libraries: readonly string[] = []) {
  return async ({ canvas, step, userEvent }: StoryContext) => {
    const checkForms = async () => {
      const errorForm = within(canvas.getByRole("form", { name: "Error" }))

      for (const { hint, requiredMessage } of Object.values(fieldText)) {
        await expect((await errorForm.findAllByText(requiredMessage))[0]).toBeVisible()

        // Each hint stays below its field, with an error or without one.
        await expect(canvas.getAllByText(hint)).toHaveLength(fieldStates.length)
      }

      // A refused save focuses the first invalid field of its own form, not another form's.
      const filledForm = within(canvas.getByRole("form", { name: "Filled" }))
      const nameInput = filledForm.getByRole("textbox", { name: "Name" })
      await userEvent.clear(nameInput)
      await userEvent.click(filledForm.getByRole("button", { name: "Save" }))
      await waitFor(() => expect(nameInput).toHaveFocus())
      await userEvent.click(filledForm.getByRole("button", { name: "Reset" }))
      await expect(nameInput).toHaveValue("Ada")

      await userEvent.click(filledForm.getByRole("button", { name: "Save" }))
      await expect(await filledForm.findByText('combobox: "london"')).toBeVisible()
    }

    if (libraries.length === 0) {
      await checkForms()
    }

    for (const library of libraries) {
      await step(library, async () => {
        await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Form library" }), library)
        await checkForms()
      })
    }
  }
}
