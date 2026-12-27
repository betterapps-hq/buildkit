import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, it, vi } from "vite-plus/test"
import { ControlledCheckbox, ControlledCombobox, ControlledField, ControlledInput, type FieldBinding } from "./index.js"

afterEach(cleanup)

const getBinding = (binding: Partial<FieldBinding<string>> = {}): FieldBinding<string> => ({
  name: "nickname",
  value: "Ada",
  onChange: () => undefined,
  onBlur: () => undefined,
  ref: null,
  disabled: false,
  isInvalid: false,
  ...binding
})

function show(binding?: Partial<FieldBinding<string>>) {
  render(
    <ControlledField
      control={ControlledInput}
      field={getBinding(binding)}
      label="Nickname"
      hint="You can change it later"
      required
      placeholder="What people call you"
    />
  )

  const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Nickname" })

  return { input, field: input.closest<HTMLElement>("[data-slot='field']") }
}

it("gives the control what the form knows, and the control's own props", () => {
  const { input, field } = show({ disabled: true })

  expect(input.name).toBe("nickname")
  expect(input.value).toBe("Ada")
  expect(input.placeholder).toBe("What people call you")
  expect(input.disabled).toBe(true)
  expect(input.getAttribute("aria-required")).toBe("true")

  // shadcn dims the label from this.
  expect(field?.dataset.disabled).toBe("true")
})

it("turns red with the form's error, and keeps its hint", () => {
  const { input, field } = show({ isInvalid: true, error: "Already taken" })

  expect(screen.getByRole("alert").textContent).toBe("Already taken")
  expect(screen.getByText("You can change it later")).toBeTruthy()
  expect(input.getAttribute("aria-invalid")).toBe("true")
  expect(field?.dataset.invalid).toBe("true")
})

it("turns red without a message when the error has no text", () => {
  const { input, field } = show({ isInvalid: true })

  expect(screen.queryByRole("alert")).toBeNull()
  expect(input.getAttribute("aria-invalid")).toBe("true")
  expect(field?.dataset.invalid).toBe("true")
})

it("leaves out an error's text while the form says the field is valid", () => {
  const { input } = show({ error: "Already taken" })

  expect(screen.queryByRole("alert")).toBeNull()
  expect(input.getAttribute("aria-invalid")).not.toBe("true")
})

it("tells the form about a change before the app", async () => {
  const calls: string[] = []

  render(
    <ControlledField
      control={ControlledInput}
      field={getBinding({
        value: "",
        onChange: (value) => void calls.push(`form: ${value}`),
        onBlur: () => void calls.push("form: left")
      })}
      label="Nickname"
      onChange={(value) => void calls.push(`app: ${value}`)}
      onBlur={() => void calls.push("app: left")}
    />
  )

  await userEvent.type(screen.getByRole("textbox"), "A")
  await userEvent.tab()

  expect(calls).toEqual(["form: A", "app: A", "form: left", "app: left"])
})

it("gives the element to both the form and the app", () => {
  const formRef = vi.fn<(element: HTMLElement | null) => void>()
  const appRef = vi.fn<(element: HTMLElement | null) => void>()

  render(
    <ControlledField control={ControlledInput} field={getBinding({ ref: formRef })} label="Nickname" ref={appRef} />
  )

  const input = screen.getByRole("textbox")
  expect(formRef).toHaveBeenCalledWith(input)
  expect(appRef).toHaveBeenCalledWith(input)
})

it("takes its layout from fieldProps", () => {
  render(
    <ControlledField
      control={ControlledCheckbox}
      field={{ ...getBinding(), value: true, onChange: vi.fn<(value: boolean) => void>() }}
      label="Remember me"
      fieldProps={{ orientation: "horizontal", controlPosition: "start" }}
    />
  )

  const checkbox = screen.getByRole("checkbox", { name: "Remember me" })
  expect(checkbox.getAttribute("aria-checked")).toBe("true")
  expect(checkbox.closest<HTMLElement>("[data-slot='field']")?.dataset.orientation).toBe("horizontal")
})

const cities = [{ value: "lisbon", label: "Lisbon" }]

const getValueBinding = <TValue,>(value: TValue, onChange: (value: TValue) => void): FieldBinding<TValue> => ({
  ...getBinding(),
  value,
  onChange
})

/** Never rendered: type checking it proves that a control's `multiple` decides which values its field can hold. */
export function TypeExamples() {
  const one = getValueBinding<string | null>(null, () => undefined)
  const several = getValueBinding<string[]>([], () => undefined)

  return (
    <>
      <ControlledField control={ControlledCombobox} field={one} label="City" items={cities} />
      <ControlledField control={ControlledCombobox} field={several} label="Cities" items={cities} multiple />
      {/* @ts-expect-error A combobox only holds a list with `multiple`. */}
      <ControlledField control={ControlledCombobox} field={several} label="Cities" items={cities} />
      {/* @ts-expect-error A checkbox can't hold text. */}
      <ControlledField control={ControlledCheckbox} field={getBinding()} label="Remember me" />
      {/* @ts-expect-error A combobox needs items. */}
      <ControlledField control={ControlledCombobox} field={one} label="City" />
    </>
  )
}
