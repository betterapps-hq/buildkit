import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"
import { fieldText } from "./exampleFields.js"
import { fieldStates } from "./fieldStates.js"
import { FormControlsPlayground } from "./FormControlsPlayground.js"

const meta = {
  title: "shadcn/shadcn-form-controls",
  component: FormControlsPlayground,
  // Several forms side by side need more room than the example frame has.
  parameters: { a11y: { test: "error" }, buildkitDocumentation: true, controls: { disable: true } }
} satisfies Meta<typeof FormControlsPlayground>

export default meta

export const Playground: StoryObj<typeof meta> = {
  play: async ({ canvas, step, userEvent }) => {
    for (const library of ["React Hook Form", "TanStack Form"]) {
      await step(library, async () => {
        await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Form library" }), library)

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
      })
    }
  }
}
