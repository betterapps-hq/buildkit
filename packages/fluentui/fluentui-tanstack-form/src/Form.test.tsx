import { FluentProvider, webLightTheme } from "@fluentui/react-components"
import { useForm, type StandardSchemaV1 } from "@tanstack/react-form"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactNode } from "react"
import { createPortal } from "react-dom"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { Form, FormError, InputField } from "./index.js"

afterEach(cleanup)

type Values = { name: string; email: string }

type FailedSave = string | { form?: string; fields: { name?: string } }

type ExampleProps = {
  schema?: StandardSchemaV1<Values>
  /** Gives an error when the save failed. */
  onSave?: (values: Values) => FailedSave | undefined
  children?: ReactNode
}

function Example({ schema, onSave = () => undefined, children }: ExampleProps) {
  const form = useForm({
    defaultValues: { name: "", email: "" },
    validators: { onBlur: schema, onSubmitAsync: async ({ value }) => onSave(value) }
  })

  return (
    <FluentProvider theme={webLightTheme}>
      <Form form={form} aria-label="Member">
        <InputField form={form} name="name" label="Name" required={schema ? true : "Enter a name"} />
        <InputField form={form} name="email" label="Email" />
        <FormError form={form} />
        <button type="submit">Save</button>
        {children}
      </Form>
    </FluentProvider>
  )
}

const getForm = () => screen.getByRole<HTMLFormElement>("form", { name: "Member" })

const getName = () => screen.getByRole("textbox", { name: "Name" })

const save = () => userEvent.click(screen.getByRole("button", { name: "Save" }))

const searchForm = (
  <form aria-label="Search" onSubmit={(event) => event.preventDefault()}>
    <button type="submit">Search</button>
  </form>
)

/** A schema that needs both values, and lets only Ada in once it has them. */
const memberSchema: StandardSchemaV1<Values> = {
  "~standard": {
    version: 1,
    vendor: "test",
    validate: (value) => {
      // SAFETY: the form only validates its own values.
      const { name, email } = value as Values

      const missing = [
        ...(name ? [] : [{ path: ["name"], message: "Enter a name" }]),
        ...(email ? [] : [{ path: ["email"], message: "Enter an email address" }])
      ]

      if (missing.length > 0) {
        return { issues: missing }
      }

      return name === "Ada" ? { value: { name, email } } : { issues: [{ message: "Only Ada can join" }] }
    }
  }
}

describe("Form", () => {
  it("saves valid values, without the browser's own validation or a page load", async () => {
    const onSave = vi.fn<(values: Values) => undefined>()
    render(<Example onSave={onSave} />)

    await userEvent.type(getName(), "Ada")

    expect(getForm().noValidate).toBe(true)
    // `fireEvent` gives false when the browser's own submit was stopped.
    expect(fireEvent.submit(getForm())).toBe(false)
    await waitFor(() => expect(onSave).toHaveBeenCalledExactlyOnceWith({ name: "Ada", email: "" }))
  })

  it("doesn't save invalid values", async () => {
    const onSave = vi.fn<() => undefined>()
    render(<Example onSave={onSave} />)

    await save()

    expect(await screen.findByText("Enter a name")).toBeTruthy()
    expect(onSave).not.toHaveBeenCalled()
  })

  it("doesn't save when an error already shows, even in the form's own async check", async () => {
    const onSave = vi.fn<() => undefined>()
    render(<Example onSave={onSave} />)

    await userEvent.click(getName())
    await userEvent.tab()
    await screen.findByText("Enter a name")

    await save()
    await waitFor(() => expect(document.activeElement).toBe(getName()))
    expect(onSave).not.toHaveBeenCalled()
  })

  it("leaves a form that's opened inside it alone", async () => {
    render(<Example>{createPortal(searchForm, document.body)}</Example>)

    await userEvent.click(screen.getByRole("button", { name: "Search" }))
    expect(screen.queryByText("Enter a name")).toBeNull()

    await save()
    expect(await screen.findByText("Enter a name")).toBeTruthy()
  })
})

describe("FormError", () => {
  it("announces a failed save, and lets people try again without an edit", async () => {
    const onSave = vi.fn<() => string | undefined>().mockReturnValueOnce("We couldn't save this")
    render(<Example onSave={onSave} />)

    expect(screen.queryByRole("alert")).toBeNull()

    await userEvent.type(getName(), "Ada")
    await save()
    expect((await screen.findByRole("alert")).textContent).toBe("We couldn't save this")

    await save()
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
  })

  it("keeps a failed save's error when focus leaves a field, so nothing moves under the pointer", async () => {
    render(<Example onSave={() => "We couldn't save this"} />)

    await userEvent.type(getName(), "Ada{Enter}")
    await screen.findByText("We couldn't save this")

    await userEvent.tab()
    expect(document.activeElement).not.toBe(getName())
    expect(screen.getByText("We couldn't save this")).toBeTruthy()
  })

  it("clears a failed save's error once a field is edited", async () => {
    render(<Example onSave={() => "We couldn't save this"} />)

    await userEvent.type(getName(), "Ada")
    await save()
    await screen.findByText("We couldn't save this")

    await userEvent.type(getName(), "!")
    await waitFor(() => expect(screen.queryByText("We couldn't save this")).toBeNull())
  })

  it("shows the form's error apart from a field's", async () => {
    render(<Example onSave={() => ({ form: "We couldn't save this", fields: { name: "That name is taken" } })} />)

    await userEvent.type(getName(), "Ada")
    await save()

    expect(await screen.findByText("We couldn't save this")).toBeTruthy()
    expect(screen.getByText("That name is taken")).toBeTruthy()
  })

  it("shows nothing for an error that only a field has", async () => {
    render(<Example onSave={() => ({ fields: { name: "That name is taken" } })} />)

    await userEvent.type(getName(), "Ada")
    await save()

    await screen.findByText("That name is taken")
    expect(screen.getAllByRole("alert")).toHaveLength(1)
  })
})

describe("a schema for the whole form", () => {
  it("shows an error only on fields that were used, until a save", async () => {
    render(<Example schema={memberSchema} />)

    await userEvent.click(getName())
    await userEvent.tab()
    expect(await screen.findByText("Enter a name")).toBeTruthy()
    expect(screen.queryByText("Enter an email address")).toBeNull()

    await save()
    expect(await screen.findByText("Enter an email address")).toBeTruthy()
    await waitFor(() => expect(document.activeElement).toBe(getName()))
  })

  it("shows its error about the whole form, and clears it once it's corrected", async () => {
    render(<Example schema={memberSchema} />)

    await userEvent.type(getName(), "Grace")
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "ada@example.com")
    await save()
    expect((await screen.findByRole("alert")).textContent).toBe("Only Ada can join")

    // Before focus leaves the field, so nothing moves under a pointer that's about to press Save.
    await userEvent.clear(getName())
    await userEvent.type(getName(), "Ada")
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
  })
})
