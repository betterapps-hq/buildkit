import type { StoryContext } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"

type MenuFocusContext = Pick<StoryContext, "canvas" | "canvasElement" | "userEvent">

/** Asks from the menu with the keyboard, then declines with the button and with Escape. */
export async function checkMenuFocus({ canvas, canvasElement, userEvent }: MenuFocusContext) {
  // Menus and dialogs open outside the story's own element.
  const page = within(canvasElement.ownerDocument.body)
  const menuButton = canvas.getByRole("button", { name: "Draft actions" })

  const refusals = [
    () => userEvent.click(page.getByRole("button", { name: "Keep draft" })),
    () => userEvent.keyboard("{Escape}")
  ]

  for (const refuse of refusals) {
    menuButton.focus()
    await userEvent.keyboard("{Enter}")
    const item = await page.findByRole("menuitem", { name: "Delete draft" })
    await waitFor(() => expect(item).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    const dialog = await page.findByRole("dialog", { name: "Delete draft?" })
    await waitFor(() => expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true))
    await refuse()
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await waitFor(() => expect(menuButton).toHaveFocus())
  }
}
