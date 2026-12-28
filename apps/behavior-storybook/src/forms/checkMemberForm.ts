import type { StoryContext } from "@storybook/react-vite"
import { expect, waitFor } from "storybook/test"
import { inPage } from "./checkField.js"
import { memberMessages, saveFailedMessage, saveFailsLabel } from "./memberForm.js"

/** Takes a whole form through a save that's incomplete, one that fails, and another try. */
export async function checkMemberForm({ canvas, canvasElement, step, userEvent }: StoryContext) {
  const getName = () => canvas.getByRole("textbox", { name: "Name" })
  const save = () => userEvent.click(canvas.getByRole("button", { name: "Save" }))

  await step("Shows every field's error when one already shows, and focuses the first one", async () => {
    await userEvent.click(getName())
    await userEvent.tab()
    await expect(await canvas.findByText(memberMessages.name)).toBeVisible()
    await expect(canvas.queryByText(memberMessages.role)).not.toBeInTheDocument()

    await save()
    await expect(await canvas.findByText(memberMessages.role)).toBeVisible()
    await expect(canvas.getByText(memberMessages.name)).toBeVisible()
    await waitFor(() => expect(getName()).toHaveFocus())
  })

  await step("Announces a save that failed, and keeps the values", async () => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Role" }))
    await userEvent.click(await inPage({ canvasElement }).findByRole("option", { name: "Editor" }))
    await userEvent.click(canvas.getByRole("switch", { name: saveFailsLabel }))
    await userEvent.type(getName(), "Ada{Enter}")

    const error = await canvas.findByText(saveFailedMessage)
    await expect(error).toBeVisible()
    await expect(error.closest("[role='alert']")).not.toBeNull()
    await expect(getName()).toHaveValue("Ada")
    await expect(canvas.getByRole("status")).toHaveTextContent("Nothing saved yet")
  })

  await step("Keeps that error when focus leaves the field, so the Save button stays under the pointer", async () => {
    await userEvent.tab()
    await expect(getName()).not.toHaveFocus()
    await expect(canvas.getByText(saveFailedMessage)).toBeVisible()
  })

  await step("Saves on another try, without an edit", async () => {
    await userEvent.click(canvas.getByRole("switch", { name: saveFailsLabel }))
    await save()
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Ada, editor"))
    await expect(canvas.queryByText(saveFailedMessage)).not.toBeInTheDocument()
  })
}
