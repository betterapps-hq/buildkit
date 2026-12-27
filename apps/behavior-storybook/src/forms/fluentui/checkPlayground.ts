import type { StoryContext } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"
import { fieldHints, requiredMessages, type ExampleFieldName } from "./exampleFields.js"
import { fieldStates } from "./fieldStates.js"

type CheckPlaygroundOptions = {
  names: readonly ExampleFieldName[]
  /** The form libraries to choose between, if there's more than one. */
  libraries?: readonly string[]
}

/** Checks every field's messages in every state, and that several forms on a page keep to themselves. */
export function checkPlayground({ names, libraries = [] }: CheckPlaygroundOptions) {
  return async ({ canvas, step, userEvent }: StoryContext) => {
    const checkForms = async () => {
      const errorForm = within(canvas.getByRole("form", { name: "Error" }))

      for (const name of names) {
        await expect(await errorForm.findByText(requiredMessages[name])).toBeVisible()

        // Each hint stays below its field, with an error or without one.
        await expect(canvas.getAllByText(fieldHints[name])).toHaveLength(fieldStates.length)
      }

      await expect(canvas.getAllByText("Looks good")).toHaveLength(names.length)
      await expect(canvas.getAllByText("Check this before you save")).toHaveLength(names.length)

      // Below the form that opens with errors, a refused save still focuses its own first field.
      const warningForm = within(canvas.getByRole("form", { name: "Warning" }))
      const city = warningForm.getByRole("combobox", { name: "City" })
      await userEvent.clear(city)
      await userEvent.click(warningForm.getByRole("button", { name: "Save" }))
      await waitFor(() => expect(city).toHaveFocus())
      await userEvent.click(warningForm.getByRole("button", { name: "Reset" }))
      await expect(city).toHaveValue("London")

      const filledForm = within(canvas.getByRole("form", { name: "Filled" }))
      await userEvent.click(filledForm.getByRole("button", { name: "Save" }))
      await expect(await filledForm.findByText(/combobox: "london"/)).toBeVisible()
    }

    if (libraries.length === 0) {
      await checkForms()
    }

    for (const library of libraries) {
      await step(library, async () => {
        await userEvent.click(canvas.getByRole("radio", { name: library }))
        await checkForms()
      })
    }
  }
}
