import { act, cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useEffect, useState } from "react"
import { afterEach, expect, it } from "vite-plus/test"
import { createModalManager, ModalRenderer } from "./index.js"
import type { ModalSurfaceProps } from "./index.js"

afterEach(cleanup)

/** Leaves after its exit, as UI libraries' dialogs do, without returning focus. */
function Surface({ entry, title, body, footer, children }: ModalSurfaceProps<object>) {
  useEffect(() => {
    if (entry.status !== "closing") {
      return undefined
    }

    const exit = setTimeout(entry.finishExit)

    return () => clearTimeout(exit)
  }, [entry])

  return (
    <section aria-label={String(title)}>
      {body}
      {footer}
      {children}
    </section>
  )
}

function createManager() {
  return createModalManager({ adapter: { Surface } })
}

it("skips a place that no longer takes focus", async () => {
  const user = userEvent.setup()
  const manager = createManager()

  function Report() {
    const [isSending, setIsSending] = useState(false)

    async function onSend() {
      setIsSending(await manager.confirm({ title: "Send report?" }))
    }

    return (
      <>
        <button>Edit report</button>
        <button disabled={isSending} onClick={() => void onSend()}>
          Send report
        </button>
      </>
    )
  }

  render(
    <>
      <Report />
      <ModalRenderer manager={manager} />
    </>
  )
  await user.click(screen.getByRole("button", { name: "Edit report" }))
  await user.click(screen.getByRole("button", { name: "Send report" }))
  await user.click(screen.getByRole("button", { name: "Confirm" }))
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit report" })))
})

it("never returns focus behind a modal that's still open", async () => {
  const user = userEvent.setup()
  const manager = createManager()

  function Tags() {
    const [hasTag, setHasTag] = useState(true)

    async function onRemove() {
      setHasTag(!(await manager.confirm({ title: "Remove tag?" })))
    }

    return hasTag ? <button onClick={() => void onRemove()}>Remove tag</button> : <p>No tags</p>
  }

  render(
    <>
      <button onClick={() => void manager.open({ title: "Tags", body: <Tags />, footer: null })}>Manage tags</button>
      <ModalRenderer manager={manager} />
    </>
  )
  const launcher = screen.getByRole("button", { name: "Manage tags" })
  await user.click(launcher)
  await user.click(screen.getByRole("button", { name: "Remove tag" }))
  await user.click(screen.getByRole("button", { name: "Confirm" }))
  expect(await screen.findByText("No tags")).toBeDefined()
  expect(manager.getSnapshot()).toHaveLength(1)
  expect(document.activeElement).not.toBe(launcher)
  act(() => manager.closeAll())
  await waitFor(() => expect(document.activeElement).toBe(launcher))
})

it("returns focus to where it was when the renderer mounts after the modal opens", async () => {
  const user = userEvent.setup()
  const manager = createManager()

  function LazyApp() {
    const [isReady, setIsReady] = useState(false)

    return (
      <>
        <button
          onClick={() => {
            void manager.confirm({ title: "Delete draft?" })
            setIsReady(true)
          }}
        >
          Delete draft
        </button>
        {isReady && <ModalRenderer manager={manager} />}
      </>
    )
  }

  render(<LazyApp />)
  await user.click(screen.getByRole("button", { name: "Delete draft" }))
  await user.click(screen.getByRole("button", { name: "Cancel" }))
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Delete draft" })))
})
