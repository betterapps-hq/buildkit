import { FluentProvider, webLightTheme } from "@fluentui/react-components"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState, type ComponentProps } from "react"
import { useForm, type UseFormProps } from "react-hook-form"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import {
  CheckboxField,
  ComboboxField,
  DatePickerField,
  DropdownField,
  InputField,
  RadioGroupField,
  RatingField,
  SliderField,
  SpinButtonField,
  SwitchField,
  TagPickerField,
  TextareaField,
  TimePickerField
} from "./index.js"

beforeEach(() => {
  const cancel = Animation.prototype.cancel

  // Fluent cancels its popup's animation when the popup closes. A browser counts that as handled, but Happy DOM doesn't.
  vi.spyOn(Animation.prototype, "cancel").mockImplementation(function (this: Animation) {
    void this.finished.catch(() => undefined)
    cancel.call(this)
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

type Values = {
  about: string
  alerts: boolean
  city: string | null
  date: Date | null
  name: string
  plan: string
  rating: number
  role: string | null
  seats: number | null
  terms: boolean
  time: Date | null
  topics: string[]
  volume: number
}

const day = new Date(2026, 0, 15)

const options = [
  { value: "one", text: "One" },
  { value: "two", text: "Two" }
]

const plans = options.map(({ value, text }) => ({ value, label: text }))

const filled: Values = {
  about: "Mathematician",
  alerts: true,
  city: "one",
  date: day,
  name: "Ada",
  plan: "one",
  rating: 3,
  role: "one",
  seats: 3,
  terms: true,
  time: new Date(2026, 0, 15, 9, 0),
  topics: ["one"],
  volume: 40
}

const messages = {
  about: "Enter something about you",
  alerts: "Turn on alerts",
  city: "Choose a city",
  date: "Choose a date",
  name: "Enter a name",
  plan: "Choose a plan",
  rating: "Choose a rating",
  role: "Choose a role",
  seats: "Enter seats",
  terms: "Accept the terms",
  time: "Choose a time",
  topics: "Choose a topic",
  volume: "Set the volume"
} satisfies { [TName in keyof Values]: string }

const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))

/** The text a screen reader reads after a control's name. */
const getDescription = (control: HTMLElement) =>
  (control.getAttribute("aria-describedby")?.split(" ") ?? []).map((id) => document.getElementById(id)?.textContent)

const isRequired = "[required], [aria-required='true']"

type ExampleProps = { start?: Values; disabled?: boolean; onSave?: (values: Partial<Values>) => void }

/** Every field in one form, each of them required. */
function Example({ start, disabled, onSave = () => undefined }: ExampleProps) {
  const form = useForm<Values>({ defaultValues: start, mode: "onTouched" })

  const getFieldProps = <TName extends keyof Values>(name: TName) => ({
    form,
    name,
    disabled,
    required: messages[name]
  })

  return (
    <FluentProvider theme={webLightTheme}>
      <form noValidate onSubmit={(event) => void form.handleSubmit((values) => onSave(values))(event)}>
        <InputField {...getFieldProps("name")} label="Name" />
        <TextareaField {...getFieldProps("about")} label="About" />
        <SpinButtonField {...getFieldProps("seats")} label="Seats" />
        <CheckboxField {...getFieldProps("terms")} label="Terms" />
        <SwitchField {...getFieldProps("alerts")} label="Alerts" />
        <DropdownField {...getFieldProps("role")} label="Role" options={options} />
        <ComboboxField {...getFieldProps("city")} label="City" options={options} />
        <RadioGroupField {...getFieldProps("plan")} label="Plan" options={plans} />
        <TagPickerField {...getFieldProps("topics")} label="Topics" options={options} />
        <SliderField {...getFieldProps("volume")} label="Volume" />
        <RatingField {...getFieldProps("rating")} label="Rating" />
        <DatePickerField {...getFieldProps("date")} label="Date" allowTextInput openOnClick={false} disableAutoFocus />
        <TimePickerField
          {...getFieldProps("time")}
          label="Time"
          dateAnchor={day}
          startHour={9}
          endHour={12}
          hourCycle="h23"
        />
        <button type="submit">Save</button>
        <button type="button" onClick={() => form.reset()}>
          Reset
        </button>
      </form>
    </FluentProvider>
  )
}

type FormProps = Pick<UseFormProps, "mode"> & { isDisabled?: boolean }

type CityProps = Pick<
  ComponentProps<typeof ComboboxField>,
  "fieldProps" | "hint" | "onBlur" | "onChange" | "ref" | "required"
> & { start?: string | null; refusedCity?: string }

/** One field, with what a form can do to it from outside. */
function City({ start = null, refusedCity, isDisabled, mode = "onTouched", ...props }: CityProps & FormProps) {
  const [saved, setSaved] = useState<string>()
  const form = useForm<Values>({ defaultValues: { city: start }, disabled: isDisabled, mode })

  return (
    <FluentProvider theme={webLightTheme}>
      <form
        noValidate
        onSubmit={(event) => void form.handleSubmit(({ city }) => setSaved(JSON.stringify(city)))(event)}
      >
        <ComboboxField
          {...props}
          form={form}
          name="city"
          label="City"
          options={options}
          rules={{ validate: (city) => city !== refusedCity || "Not that city" }}
        />
        <p>Outside</p>
        <button type="submit">Save</button>
        <button
          type="button"
          onClick={() => form.setError("city", { message: "The server refused it" }, { shouldFocus: true })}
        >
          Refuse
        </button>
      </form>
      <output>{saved}</output>
    </FluentProvider>
  )
}

// Editing every control in one form takes a few seconds on a busy machine, which is close to the usual limit.
const editEveryFieldTimeout = 20_000

describe("every field", () => {
  it("saves the value it starts with", async () => {
    const onSave = vi.fn<(values: Partial<Values>) => void>()
    render(<Example start={filled} onSave={onSave} />)

    await press("Save")

    await waitFor(() => expect(onSave).toHaveBeenCalledWith(filled))
  })

  it("shows its message when saved empty, and the first takes focus", async () => {
    const onSave = vi.fn<(values: Partial<Values>) => void>()
    render(<Example onSave={onSave} />)

    // A second try takes focus back to the field that still needs a value.
    for (const button of ["Save", "Save"]) {
      await press(button)
      await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" })))
    }

    for (const message of Object.values(messages)) {
      expect(screen.getByText(message)).toBeTruthy()
    }

    expect(onSave).not.toHaveBeenCalled()
  })

  it(
    "saves edits, and is empty again after a reset",
    async () => {
      const user = userEvent.setup()
      const onSave = vi.fn<(values: Partial<Values>) => void>()
      const reportError = vi.spyOn(console, "error").mockImplementation(() => undefined)
      const option = (name: string) => screen.findByRole("option", { name })
      render(<Example onSave={onSave} />)

      await user.type(screen.getByRole("textbox", { name: "Name" }), "Grace")
      await user.type(screen.getByRole("textbox", { name: "About" }), "Admiral")
      await user.type(screen.getByRole("spinbutton", { name: "Seats" }), "12")
      await user.click(screen.getByRole("checkbox", { name: "Terms" }))
      await user.click(screen.getByRole("switch", { name: "Alerts" }))
      await user.click(screen.getByRole("combobox", { name: "Role" }))
      await user.click(await option("Two"))
      await user.type(screen.getByRole("combobox", { name: "City" }), "tw")
      await user.click(await option("Two"))
      await user.click(screen.getByRole("radio", { name: "Two" }))
      await user.click(screen.getByRole("combobox", { name: "Topics" }))
      await user.click(await option("Two"))
      fireEvent.change(screen.getByRole("slider", { name: "Volume" }), { target: { value: "65" } })
      await user.click(screen.getByRole("radio", { name: "5" }))
      await user.type(screen.getByRole("combobox", { name: "Date" }), "January 20, 2026")
      await user.click(screen.getByRole("combobox", { name: "Time" }))
      await user.click(await option("10:30"))
      await press("Save")

      const edited: Values = {
        about: "Admiral",
        alerts: true,
        city: "two",
        date: new Date(2026, 0, 20),
        name: "Grace",
        plan: "two",
        rating: 5,
        role: "two",
        seats: 12,
        terms: true,
        time: new Date(2026, 0, 15, 10, 30),
        topics: ["two"],
        volume: 65
      }

      await waitFor(() => expect(onSave).toHaveBeenCalledWith(edited))

      await press("Reset")
      await waitFor(() => expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Name" }).value).toBe(""))
      expect(screen.getByRole<HTMLInputElement>("combobox", { name: "City" }).value).toBe("")
      expect(screen.getByRole<HTMLInputElement>("spinbutton", { name: "Seats" }).value).toBe("")
      expect(screen.queryByText(messages.name)).toBeNull()

      // React warns here when a control switches between having a value and not having one.
      expect(reportError).not.toHaveBeenCalled()
    },
    editEveryFieldTimeout
  )

  it("keeps its value while disabled", async () => {
    const onSave = vi.fn<(values: Partial<Values>) => void>()
    render(<Example start={filled} disabled onSave={onSave} />)

    for (const role of ["textbox", "spinbutton", "checkbox", "switch", "combobox", "slider", "radio"]) {
      for (const control of screen.getAllByRole(role)) {
        // Happy DOM doesn't apply a disabled fieldset to the controls inside it, which is how the rating is disabled.
        expect(control.matches(":disabled, fieldset[disabled] *")).toBe(true)
      }
    }

    await press("Save")
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(filled))
  })
})

describe("a field", () => {
  const getCity = () => screen.getByRole<HTMLInputElement>("combobox", { name: "City" })

  const leave = async () => {
    await userEvent.click(getCity())
    await userEvent.click(screen.getByText("Outside"))
  }

  it("marks itself as required, with or without a message", () => {
    const { rerender } = render(<City />)
    expect(getCity().matches(isRequired)).toBe(false)

    for (const required of [true, "Choose a city"]) {
      rerender(<City required={required} />)
      expect(screen.getByText("City").closest("label")?.textContent).toBe("City*")
      expect(getCity().matches(isRequired)).toBe(true)
    }
  })

  it("only checks for an empty value when it has a message for one", async () => {
    render(<City required />)

    await leave()
    await press("Save")

    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("null"))
  })

  it("shows its error on leaving, above its hint, and clears it once corrected", async () => {
    render(<City required="Choose a city" hint="Where you work" />)

    await leave()
    await waitFor(() => expect(getDescription(getCity())).toEqual(["Choose a city", "Where you work"]))
    expect(getCity().getAttribute("aria-invalid")).toBe("true")

    await userEvent.type(getCity(), "tw")
    await userEvent.click(await screen.findByRole("option", { name: "Two" }))
    await waitFor(() => expect(getDescription(getCity())).toEqual(["Where you work"]))
    expect(getCity().getAttribute("aria-invalid")).not.toBe("true")
  })

  it("runs the app's own check once it has a value", async () => {
    render(<City required="Choose a city" start="one" refusedCity="one" />)

    await leave()
    await screen.findByText("Not that city")

    await userEvent.clear(getCity())
    await screen.findByText("Choose a city")
    expect(screen.queryByText("Not that city")).toBeNull()
  })

  it("shows the app's own message until there's an error", async () => {
    render(
      <City
        required="Choose a city"
        fieldProps={{ validationMessage: "From the app", validationState: "success", className: "wide" }}
      />
    )

    expect(getDescription(getCity())).toEqual(["From the app"])
    expect(getCity().getAttribute("aria-invalid")).not.toBe("true")
    expect(document.querySelector(".fui-Field.wide")).toBeTruthy()

    await leave()
    await waitFor(() => expect(getDescription(getCity())).toEqual(["Choose a city"]))
  })

  it("runs the app's own handlers, once the form has the new value", async () => {
    const calls: string[] = []
    const elements: (HTMLElement | null)[] = []

    render(
      <City
        ref={(element) => void elements.push(element)}
        onChange={(value) => void calls.push(`changed to ${value}`)}
        onBlur={() => void calls.push("left")}
      />
    )

    await userEvent.type(getCity(), "tw")
    await userEvent.click(await screen.findByRole("option", { name: "Two" }))
    await userEvent.click(screen.getByText("Outside"))

    expect(calls).toEqual(["changed to two", "left"])
    expect(elements.at(-1)).toBe(getCity())
  })

  it("puts a checkbox's label beside it, and its messages below", async () => {
    render(<Example />)

    await press("Save")
    const checkbox = screen.getByRole("checkbox", { name: "Terms" })
    await waitFor(() => expect(getDescription(checkbox)).toEqual([messages.terms]))

    expect(screen.getAllByText("Terms")).toHaveLength(1)
    expect(checkbox.parentElement?.contains(screen.getByText("Terms"))).toBe(true)
  })

  it("shows an error the app sets, takes focus, and clears it once edited", async () => {
    render(<City start="one" />)

    await press("Refuse")
    await screen.findByText("The server refused it")
    expect(document.activeElement).toBe(getCity())

    await userEvent.clear(getCity())
    await waitFor(() => expect(screen.queryByText("The server refused it")).toBeNull())
  })

  it("clears a corrected error in a form that only checks on leaving", async () => {
    render(<City required="Choose a city" mode="onBlur" />)

    await leave()
    await screen.findByText("Choose a city")

    await userEvent.type(getCity(), "tw")
    await userEvent.click(await screen.findByRole("option", { name: "Two" }))
    await waitFor(() => expect(screen.queryByText("Choose a city")).toBeNull())
  })

  it("is disabled with the whole form", () => {
    render(<City start="one" isDisabled />)

    expect(getCity().disabled).toBe(true)
  })
})

/** Never rendered: type checking it proves which form values each field accepts. */
export function TypeExamples({ defaultValues }: { defaultValues: Values & { country: string } }) {
  const form = useForm({ defaultValues })

  return (
    <>
      <DropdownField form={form} name="role" options={options} />
      {/* A form's own type often leaves out null, because its schema refuses it. */}
      <DropdownField form={form} name="country" options={options} />
      {/* @ts-expect-error A dropdown can't hold a list. */}
      <DropdownField form={form} name="topics" options={options} />
      {/* @ts-expect-error A dropdown needs options. */}
      <DropdownField form={form} name="role" />
      {/* @ts-expect-error A checkbox can't hold text. */}
      <CheckboxField form={form} name="name" />
      {/* @ts-expect-error A date picker can't hold a number. */}
      <DatePickerField form={form} name="seats" />
      {/* @ts-expect-error The form owns the value. */}
      <InputField form={form} name="name" value="Ada" />
      {/* @ts-expect-error A field needs a name from its form. */}
      <InputField form={form} name="missing" />
      {/* @ts-expect-error A required field's message goes on the field. */}
      <InputField form={form} name="name" rules={{ required: "Enter a name" }} />
    </>
  )
}
