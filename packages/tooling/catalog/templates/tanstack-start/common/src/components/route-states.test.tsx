import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import { RouteError } from "./route-states"

it("shows why a page failed, and tries again when asked", async () => {
  const reset = vi.fn<() => void>()
  render(<RouteError error={new Error("The server didn’t answer.")} reset={reset} />)

  expect(screen.getByRole("alert")).toHaveTextContent("The server didn’t answer.")

  await userEvent.click(screen.getByRole("button", { name: "Try again" }))

  expect(reset).toHaveBeenCalledOnce()
})
