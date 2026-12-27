import { FluentProvider, webLightTheme } from "@fluentui/react-components"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactNode } from "react"
import { createPortal } from "react-dom"
import { useForm, type FieldErrors, type Resolver, type UseFormReturn } from "react-hook-form"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { Form, FormError, InputField } from "./index.js"

afterEach(cleanup)

type Values = { name: string }

type ExampleProps = {
  resolver?: Resolver<Values>
  onSave?: (values: Values, form: UseFormReturn<Values>) => void
  onInvalid?: () => void
  children?: ReactNode
}

function Example({ resolver, onSave = () => undefined, onInvalid, children }: ExampleProps) {
  const form = useForm<Values>({ defaultValues: { name: "" }, resolver })

  return (
    <FluentProvider theme={webLightTheme}>
      <Form form={form} aria-label="Member" onSubmit={(values) => onSave(values, form)} onInvalid={onInvalid}>
        <InputField form={form} name="name" label="Name" required="Enter a name" />
        <FormError form={form} />
        <button type="submit">Save</button>
        {children}
      </Form>
    </FluentProvider>
  )
}

const getForm = () => screen.getByRole<HTMLFormElement>("form", { name: "Member" })

const typeName = (name: string) => userEvent.type(screen.getByRole("textbox", { name: "Name" }), name)

const save = () => userEvent.click(screen.getByRole("button", { name: "Save" }))

const searchForm = (
  <form aria-label="Search" onSubmit={(event) => event.preventDefault()}>
    <button type="submit">Search</button>
  </form>
)

describe("Form", () => {
  it("saves valid values, without the browser's own validation or a page load", async () => {
    const onSave = vi.fn<(values: Values) => void>()
    render(<Example onSave={(values) => onSave(values)} />)

    await typeName("Ada")

    expect(getForm().noValidate).toBe(true)
    // `fireEvent` gives false when the browser's own submit was stopped.
    expect(fireEvent.submit(getForm())).toBe(false)
    await waitFor(() => expect(onSave).toHaveBeenCalledExactlyOnceWith({ name: "Ada" }))
  })

  it("reports invalid values, and doesn't save them", async () => {
    const onSave = vi.fn<() => void>()
    const onInvalid = vi.fn<() => void>()
    render(<Example onSave={onSave} onInvalid={onInvalid} />)

    await save()

    await waitFor(() => expect(onInvalid).toHaveBeenCalledOnce())
    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByText("Enter a name")).toBeTruthy()
  })

  it("leaves a form that's opened inside it alone", async () => {
    const onInvalid = vi.fn<() => void>()
    render(<Example onInvalid={onInvalid}>{createPortal(searchForm, document.body)}</Example>)

    await userEvent.click(screen.getByRole("button", { name: "Search" }))
    expect(screen.queryByText("Enter a name")).toBeNull()

    await save()
    await waitFor(() => expect(onInvalid).toHaveBeenCalledOnce())
  })
})

describe("FormError", () => {
  it.each(["root", "root.server"] as const)("announces an error set on %s, until the next save", async (name) => {
    const onSave = vi.fn<(values: Values, form: UseFormReturn<Values>) => void>()
    onSave.mockImplementationOnce((_, form) => form.setError(name, { message: "We couldn't save this" }))
    render(<Example onSave={onSave} />)

    expect(screen.queryByRole("alert")).toBeNull()

    await typeName("Ada")
    await save()
    expect((await screen.findByRole("alert")).textContent).toBe("We couldn't save this")

    await save()
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
    expect(onSave).toHaveBeenCalledTimes(2)
  })

  it("shows a schema's error about the whole form", async () => {
    const errors: FieldErrors = { "": { type: "custom", message: "Only Ada can join" } }
    const resolver: Resolver<Values> = () => ({ values: {}, errors })

    render(<Example resolver={resolver} />)

    await typeName("Grace")
    await save()

    expect((await screen.findByRole("alert")).textContent).toBe("Only Ada can join")
  })
})
