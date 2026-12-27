import { Checkbox } from "@buildkitgg/shadcn/checkbox"
import { Input } from "@buildkitgg/shadcn/input"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vite-plus/test"
import { FormField } from "./index.js"

afterEach(cleanup)

const getInput = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Email" })

/** The text a screen reader reads after a control's name. */
const getDescription = (control: HTMLElement) =>
  control
    .getAttribute("aria-describedby")
    ?.split(" ")
    .map((id) => document.getElementById(id)?.textContent)

describe("FormField", () => {
  it("names the control with its label, without reading out the required mark", () => {
    const { rerender } = render(<FormField label="Email">{(control) => <Input {...control} />}</FormField>)
    expect(getInput().matches("[aria-required], [aria-invalid], [aria-describedby]")).toBe(false)

    rerender(
      <FormField label="Email" required>
        {(control) => <Input {...control} />}
      </FormField>
    )

    expect(screen.getByText("Email").closest("label")?.textContent).toBe("Email *")
    expect(getInput().getAttribute("aria-required")).toBe("true")
  })

  it("focuses the control when its label is clicked", () => {
    render(<FormField label="Email">{(control) => <Input {...control} />}</FormField>)

    expect(screen.getByText("Email").closest("label")?.control).toBe(getInput())
  })

  it("describes the control with its error, then its hint", () => {
    const { rerender } = render(
      <FormField label="Email" hint="For your receipt" error="Enter your email">
        {(control) => <Input {...control} />}
      </FormField>
    )

    const input = getInput()
    expect(getDescription(input)).toEqual(["Enter your email", "For your receipt"])
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(screen.getByRole("alert").textContent).toBe("Enter your email")

    rerender(
      <FormField label="Email" hint="For your receipt">
        {(control) => <Input {...control} />}
      </FormField>
    )

    // The same element, so correcting an error doesn't take focus away.
    expect(getInput()).toBe(input)
    expect(getDescription(input)).toEqual(["For your receipt"])
    expect(input.matches("[aria-invalid]")).toBe(false)
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it.each(["start", "end"] as const)("puts a horizontal control at the %s of its label", (controlPosition) => {
    render(
      <FormField
        label="Accept the terms"
        hint="You can read them later"
        error="Accept the terms"
        orientation="horizontal"
        controlPosition={controlPosition}
      >
        {(control) => <Checkbox {...control} />}
      </FormField>
    )

    const checkbox = screen.getByRole("checkbox", { name: "Accept the terms" })
    const label = screen.getByText("Accept the terms", { selector: "label *" })
    const isControlFirst = checkbox.compareDocumentPosition(label) === Node.DOCUMENT_POSITION_FOLLOWING

    expect(isControlFirst).toBe(controlPosition === "start")
    expect(getDescription(checkbox)).toEqual(["Accept the terms", "You can read them later"])
  })

  it("passes other props to shadcn's Field", () => {
    render(
      <FormField label="Email" data-disabled data-testid="field" error="Enter your email">
        {(control) => <Input {...control} disabled />}
      </FormField>
    )

    expect(screen.getByTestId("field").dataset).toMatchObject({ disabled: "true", invalid: "true", slot: "field" })
  })
})
