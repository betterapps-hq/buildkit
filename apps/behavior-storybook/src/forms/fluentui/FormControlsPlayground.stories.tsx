import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"
import { exampleFieldNames, fieldHints, requiredMessages } from "./exampleFields.js"
import { fieldStates } from "./fieldStates.js"
import { FormControlsPlayground } from "./FormControlsPlayground.js"

const meta = {
  title: "Fluent UI/fluentui-form-controls",
  component: FormControlsPlayground,
  // Several forms side by side need more room than the example frame has.
  parameters: { a11y: { test: "error" }, buildkitDocumentation: true, controls: { disable: true } }
} satisfies Meta<typeof FormControlsPlayground>

export default meta

export const Playground: StoryObj<typeof meta> = {
  play: async ({ canvas, step, userEvent }) => {
    for (const library of ["React Hook Form", "TanStack Form"]) {
      await step(library, async () => {
        await userEvent.click(canvas.getByRole("radio", { name: library }))

        const errorForm = within(canvas.getByRole("form", { name: "Error" }))

        for (const message of Object.values(requiredMessages)) {
          await expect(await errorForm.findByText(message)).toBeVisible()
        }

        // Each hint stays below its field, with an error or without one.
        for (const hint of Object.values(fieldHints)) {
          await expect(canvas.getAllByText(hint)).toHaveLength(fieldStates.length)
        }

        await expect(canvas.getAllByText("Looks good")).toHaveLength(exampleFieldNames.length)
        await expect(canvas.getAllByText("Check this before you save")).toHaveLength(exampleFieldNames.length)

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
      })
    }
  }
}
