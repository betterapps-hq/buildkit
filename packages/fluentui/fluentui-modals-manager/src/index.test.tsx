import {
  FluentProvider,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  webLightTheme
} from "@fluentui/react-components"
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { useState } from "react"
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test"
import { createModalManager, ModalRenderer } from "./index.js"

beforeEach(() => {
  const cancel = Animation.prototype.cancel
  // Happy DOM eagerly creates finished promises; Fluent consumes animation events instead.
  // Observe the expected cancellation rejection without disabling real motion callbacks.
  vi.spyOn(Animation.prototype, "cancel").mockImplementation(function (this: Animation) {
    void this.finished.catch(() => undefined)
    cancel.call(this)
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it("renders custom slots and supports explicit accessible names with no visible title", async () => {
  const manager = createModalManager()

  const modal = manager.confirm({
    title: <em>Preview</em>,
    body: <p>Draft content</p>,
    footer: <button className="consumer-style">Preview action</button>
  })

  render(
    <FluentProvider theme={webLightTheme}>
      <ModalRenderer manager={manager} />
    </FluentProvider>
  )
  expect(screen.getByRole("dialog", { name: "Preview" })).toBeDefined()
  expect(screen.getByRole("button", { name: "Preview action" }).className).toBe("consumer-style")
  expect(screen.queryByRole("button", { name: "Confirm" })).toBeNull()
  act(() => modal.update({ title: null, ariaLabel: "Named preview", body: <p>Revised content</p>, footer: null }))
  const dialog = screen.getByRole("dialog", { name: "Named preview" })
  expect(dialog.textContent).toContain("Revised content")
  expect(screen.queryByRole("button", { name: "Preview action" })).toBeNull()
  act(() => modal.update({ title: <strong>Visible again</strong>, ariaLabel: undefined, footer: undefined }))
  expect(screen.getByRole("dialog", { name: "Visible again" })).toBeDefined()
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }))
  expect(await modal).toBe(true)
})

it("updates a custom dialog's accessible name, description, styling and Escape behavior", async () => {
  const manager = createModalManager()

  const handle = manager
    .createModal({
      title: "Profile",
      description: "Original description",
      initialState: { name: "Ada" },
      defaultResult: null,
      body: {
        component: ({ data, controls }) => (
          <button onClick={() => controls.update({ dismissible: true })}>{data.name}</button>
        )
      }
    })
    .open()

  render(
    <FluentProvider theme={webLightTheme}>
      <ModalRenderer manager={manager} />
    </FluentProvider>
  )
  act(() => {
    handle.update({
      title: "Updated profile",
      description: "Review changes",
      dismissible: false,
      surfaceProps: { className: "updated-profile" }
    })
    handle.update({ data: { name: "Grace" } })
  })
  const dialog = screen.getByRole("dialog", { name: "Updated profile" })
  expect(dialog.classList.contains("updated-profile")).toBe(true)
  expect(document.getElementById(dialog.getAttribute("aria-describedby") ?? "")?.textContent).toBe("Review changes")
  fireEvent.keyDown(dialog, { key: "Escape" })
  expect(handle.isActive()).toBe(true)
  fireEvent.click(screen.getByRole("button", { name: "Grace" }))
  fireEvent.keyDown(dialog, { key: "Escape" })
  await waitFor(() => expect(handle.isActive()).toBe(false))
  expect(await handle).toBeNull()
})

it("uses the same cancellation guard for Escape and the form's Cancel action", async () => {
  const manager = createModalManager()
  let isAllowed = false
  const guard = vi.fn<() => boolean>(() => isAllowed)

  const definition = manager.createModal({
    title: "Guarded editor",
    initialState: { name: "Ada" },
    defaultResult: null,
    beforeDismiss: guard,
    body: {
      component: function Editor({ controls, isPending }) {
        return (
          <button
            disabled={isPending}
            onClick={() => {
              void controls.dismiss()
            }}
          >
            Cancel editing
          </button>
        )
      }
    }
  })

  const handle = definition.open()
  render(
    <FluentProvider theme={webLightTheme}>
      <ModalRenderer manager={manager} />
    </FluentProvider>
  )
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" })
  await waitFor(() => expect(manager.getSnapshot()[0].isPending).toBe(false))
  expect(guard).toHaveBeenCalledOnce()
  expect(handle.isActive()).toBe(true)
  isAllowed = true
  fireEvent.click(screen.getByRole("button", { name: "Cancel editing" }))
  expect(await handle).toBeNull()
  expect(guard).toHaveBeenCalledTimes(2)
  await waitFor(() => expect(manager.getSnapshot()).toHaveLength(0))
})

it("renders Fluent dialogs with shared confirmation and exit settlement", async () => {
  const manager = createModalManager()

  const handle = manager.confirm({
    title: "Delete draft?",
    description: "This removes the draft.",
    body: "Draft contents"
  })

  render(
    <FluentProvider theme={webLightTheme}>
      <ModalRenderer manager={manager} />
    </FluentProvider>
  )
  expect(screen.getByRole("dialog").getAttribute("aria-describedby")).toBeTruthy()
  expect(screen.getByText("Draft contents")).toBeDefined()
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }))
  expect(await handle).toBe(true)
  await waitFor(() => expect(manager.getSnapshot()).toHaveLength(0))
})

it("respects dismissal policy and removes entries closed before mounting", async () => {
  const manager = createModalManager()
  const handle = manager.open({ title: "Required", dismissible: false, surfaceProps: { className: "custom" } })

  const view = render(
    <FluentProvider theme={webLightTheme}>
      <ModalRenderer manager={manager} />
    </FluentProvider>
  )

  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" })
  expect(handle.isActive()).toBe(true)
  fireEvent.click(screen.getByRole("button", { name: "Close" }))
  await handle
  await waitFor(() => expect(manager.getSnapshot()).toHaveLength(0))
  act(() => {
    const instant = manager.open({ title: "Instant" })
    instant.dismiss()
  })
  expect(manager.getSnapshot()).toHaveLength(0)
  view.unmount()
})

it("dismisses the top dialog with Escape", async () => {
  const manager = createModalManager()
  const handle = manager.alert({ title: "Notice" })
  render(
    <FluentProvider theme={webLightTheme}>
      <ModalRenderer manager={manager} />
    </FluentProvider>
  )
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" })
  await handle
  await waitFor(() => expect(manager.getSnapshot()).toHaveLength(0))
})

type BookingActionsProps = { onCancel(): void }

function BookingMenu({ onCancel }: BookingActionsProps) {
  return (
    <Menu>
      <MenuTrigger disableButtonEnhancement>
        <button>More</button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem onClick={onCancel}>Cancel booking</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  )
}

function BookingButton({ onCancel }: BookingActionsProps) {
  return <button onClick={onCancel}>Cancel booking</button>
}

/** Presses a control the way a keyboard does: it has focus first. */
function press(control: HTMLElement) {
  act(() => control.focus())
  fireEvent.click(control)
}

const openers = [
  {
    opener: "a menu item",
    returnsTo: "More",
    Actions: BookingMenu,
    async ask() {
      press(screen.getByRole("button", { name: "More" }))
      press(await screen.findByRole("menuitem", { name: "Cancel booking" }))
    }
  },
  {
    opener: "a button",
    returnsTo: "Cancel booking",
    Actions: BookingButton,
    ask: async () => press(screen.getByRole("button", { name: "Cancel booking" }))
  }
]

const refusals = [
  { answer: "no", refuse: () => press(screen.getByRole("button", { name: "Keep booking" })) },
  { answer: "Escape", refuse: () => fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" }) }
]

const declined = openers.flatMap((opener) => refusals.map((refusal) => ({ ...opener, ...refusal })))

it.each(declined)(
  "returns focus to $returnsTo when $opener asked and the answer is $answer",
  async ({ returnsTo, Actions, ask, refuse }) => {
    const manager = createModalManager()
    render(
      <FluentProvider theme={webLightTheme}>
        <Actions onCancel={() => void manager.confirm({ title: "Cancel booking?", cancelLabel: "Keep booking" })} />
        <ModalRenderer manager={manager} />
      </FluentProvider>
    )
    await ask()
    const dialog = await screen.findByRole("dialog", { name: "Cancel booking?" })
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    refuse()
    await waitFor(() => expect(manager.getSnapshot()).toHaveLength(0))
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: returnsTo })))
  }
)

it("returns focus to the previous place when the answer removes the button that asked", async () => {
  const manager = createModalManager()

  function Booking() {
    const [isBooked, setIsBooked] = useState(true)

    async function onCancel() {
      setIsBooked(!(await manager.confirm({ title: "Cancel booking?" })))
    }

    return (
      <>
        <button>Edit booking</button>
        {isBooked && <BookingButton onCancel={() => void onCancel()} />}
      </>
    )
  }

  render(
    <FluentProvider theme={webLightTheme}>
      <Booking />
      <ModalRenderer manager={manager} />
    </FluentProvider>
  )
  act(() => screen.getByRole("button", { name: "Edit booking" }).focus())
  press(screen.getByRole("button", { name: "Cancel booking" }))
  press(await screen.findByRole("button", { name: "Confirm" }))
  await waitFor(() => expect(manager.getSnapshot()).toHaveLength(0))
  expect(screen.queryByRole("button", { name: "Cancel booking" })).toBeNull()
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit booking" })))
})

it("leaves focus where the answer moved it", async () => {
  const manager = createModalManager()

  async function onCancel() {
    await manager.confirm({ title: "Cancel booking?" })
    screen.getByRole("heading", { name: "Bookings", hidden: true }).focus()
  }

  render(
    <FluentProvider theme={webLightTheme}>
      <h1 tabIndex={-1}>Bookings</h1>
      <BookingButton onCancel={() => void onCancel()} />
      <ModalRenderer manager={manager} />
    </FluentProvider>
  )
  press(screen.getByRole("button", { name: "Cancel booking" }))
  press(await screen.findByRole("button", { name: "Confirm" }))
  await waitFor(() => expect(manager.getSnapshot()).toHaveLength(0))
  // Tabster returns focus from a timer after the dialog is gone.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Bookings" }))
})

it("shows the rest of the page to screen readers again after the last dialog closes", async () => {
  const manager = createModalManager()
  render(<output>Booking saved</output>, {
    container: document.body.appendChild(document.createElement("div"))
  })
  render(
    <FluentProvider theme={webLightTheme}>
      <BookingButton onCancel={() => void manager.confirm({ title: "Cancel booking?" })} />
      <ModalRenderer manager={manager} />
    </FluentProvider>
  )
  press(screen.getByRole("button", { name: "Cancel booking" }))
  await screen.findByRole("dialog", { name: "Cancel booking?" })
  await waitFor(() => expect(screen.queryByRole("status")).toBeNull())
  press(screen.getByRole("button", { name: "Cancel" }))
  expect(await screen.findByRole("status")).toBeDefined()
})
