import { FluentProvider, webLightTheme } from "@fluentui/react-components"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, it, vi } from "vite-plus/test"
import { ControlledCheckbox, ControlledField, ControlledInput, type FieldBinding } from "../index.js"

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

const appMessage = { validationMessage: "Looks good", validationState: "success" } as const

function show(binding?: Partial<FieldBinding<string>>) {
  render(
    <FluentProvider theme={webLightTheme}>
      <ControlledField
        control={ControlledInput}
        field={getBinding(binding)}
        label="Nickname"
        required
        fieldProps={appMessage}
        placeholder="What people call you"
      />
    </FluentProvider>
  )

  return screen.getByRole<HTMLInputElement>("textbox", { name: "Nickname" })
}

it("gives the control what the form knows, and the control's own props", () => {
  const input = show({ disabled: true })

  expect(input.name).toBe("nickname")
  expect(input.value).toBe("Ada")
  expect(input.placeholder).toBe("What people call you")
  expect(input.disabled).toBe(true)
  expect(input.required).toBe(true)
})

it("shows the form's error in place of the app's message", () => {
  const input = show({ isInvalid: true, error: "Already taken" })

  expect(screen.getByText("Already taken")).toBeTruthy()
  expect(screen.queryByText("Looks good")).toBeNull()
  expect(input.getAttribute("aria-invalid")).toBe("true")
})

it("doesn't show the app's message on an invalid field whose error has no text", () => {
  const input = show({ isInvalid: true })

  expect(screen.queryByText("Looks good")).toBeNull()
  expect(input.getAttribute("aria-invalid")).toBe("true")
})

it("tells the form about a change before the app", async () => {
  const calls: string[] = []

  render(
    <FluentProvider theme={webLightTheme}>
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
    </FluentProvider>
  )

  await userEvent.type(screen.getByRole("textbox"), "A")
  await userEvent.tab()

  expect(calls).toEqual(["form: A", "app: A", "form: left", "app: left"])
})

it("can leave the label to the control", () => {
  render(
    <FluentProvider theme={webLightTheme}>
      <ControlledField
        control={ControlledCheckbox}
        field={{ ...getBinding(), value: true, onChange: vi.fn<(value: boolean) => void>() }}
        isLabelBeside
        label="Remember me"
      />
    </FluentProvider>
  )

  const checkbox = screen.getByRole<HTMLInputElement>("checkbox", { name: "Remember me" })
  expect(checkbox.checked).toBe(true)
  expect(checkbox.parentElement?.contains(screen.getByText("Remember me"))).toBe(true)
})
