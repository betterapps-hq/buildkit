import { useForm, type StandardSchemaV1 } from "@tanstack/react-form"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState, type ComponentProps } from "react"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
  CheckboxField,
  ComboboxField,
  DatePickerField,
  InputField,
  InputOTPField,
  NativeSelectField,
  RadioGroupField,
  SelectField,
  SliderField,
  SwitchField,
  TextareaField,
  ToggleGroupField,
  type TanstackFormOptions
} from "./index.js"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

type Values = {
  about: string
  alerts: boolean
  align: string | null
  city: string | null
  code: string
  country: string
  date: Date | null
  name: string
  plan: string
  role: string | null
  terms: boolean
  topics: string[]
  volume: number
}

const items = [
  { value: "one", label: "One" },
  { value: "two", label: "Two" }
]

// The browser's own list is always on the page, so its labels differ from the ones in the lists that open.
const countries = [
  { value: "one", label: "Portugal" },
  { value: "two", label: "Spain" }
]

const filled: Values = {
  about: "Mathematician",
  alerts: true,
  align: "one",
  city: "one",
  code: "1234",
  country: "one",
  date: new Date(2026, 0, 15),
  name: "Ada",
  plan: "one",
  role: "one",
  terms: true,
  topics: ["one"],
  volume: 40
}

const messages = {
  about: "Enter something about you",
  alerts: "Turn on alerts",
  align: "Choose an alignment",
  city: "Choose a city",
  code: "Enter the code",
  country: "Choose a country",
  date: "Enter a date",
  name: "Enter a name",
  plan: "Choose a plan",
  role: "Choose a role",
  terms: "Accept the terms",
  topics: "Choose a topic",
  volume: "Set the volume"
} satisfies { [TName in keyof Values]: string }

const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))

/** The text a screen reader reads after a control's name. */
const getDescription = (control: HTMLElement) =>
  (control.getAttribute("aria-describedby")?.split(" ") ?? []).map((id) => document.getElementById(id)?.textContent)

const isRequired = "[required], [aria-required='true']"

// Base UI hides a slider's thumb until the browser lays it out, which Happy DOM doesn't do.
const getSlider = () => screen.getByRole("slider", { hidden: true })

type ExampleProps = {
  start?: Values
  disabled?: boolean
  isNameDisabled?: boolean
  onSave?: (values: Partial<Values>) => void
}

/** Every field in one form, each of them required. */
function Example({ start, disabled, isNameDisabled, onSave = () => undefined }: ExampleProps) {
  // SAFETY: a form can start without values, as one does while someone is still filling it in.
  const form = useForm({ defaultValues: start ?? ({} as Values), onSubmit: ({ value }) => onSave(value) })

  const getFieldProps = <TName extends keyof Values>(name: TName) => ({
    form,
    name,
    disabled,
    required: messages[name]
  })

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <InputField {...getFieldProps("name")} label="Name" disabled={disabled || isNameDisabled} />
      <TextareaField {...getFieldProps("about")} label="About" />
      <InputOTPField {...getFieldProps("code")} label="Code" maxLength={4} />
      <NativeSelectField {...getFieldProps("country")} label="Country" items={countries} />
      <SelectField {...getFieldProps("role")} label="Role" items={items} />
      <ComboboxField {...getFieldProps("city")} label="City" items={items} />
      <ComboboxField {...getFieldProps("topics")} label="Topics" multiple items={items} />
      <DatePickerField {...getFieldProps("date")} label="Date" calendarProps={{ defaultMonth: new Date(2026, 0, 1) }} />
      <CheckboxField {...getFieldProps("terms")} label="Terms" />
      <SwitchField {...getFieldProps("alerts")} label="Alerts" />
      <RadioGroupField {...getFieldProps("plan")} label="Plan" items={items} />
      <ToggleGroupField {...getFieldProps("align")} label="Alignment" items={items} />
      <SliderField {...getFieldProps("volume")} label="Volume" />
      <button type="submit">Save</button>
      <button type="button" onClick={() => form.reset()}>
        Reset
      </button>
    </form>
  )
}

type CityProps = Pick<
  ComponentProps<typeof ComboboxField>,
  "fieldProps" | "hint" | "onBlur" | "onChange" | "ref" | "required"
> & {
  start?: string | null
  refusedCity?: string
  validators?: TanstackFormOptions<Pick<Values, "city">, "city">["validators"]
}

/** One field, with what a form can do to it from outside. */
function City({ start = null, refusedCity, validators, ...props }: CityProps) {
  const [saved, setSaved] = useState<string>()
  const [isRefused, setIsRefused] = useState(false)
  const defaultValues: Pick<Values, "city"> = { city: start }

  const form = useForm({
    defaultValues,
    validators: {
      onSubmitAsync: async () => (isRefused ? { fields: { city: "The server refused it" } } : undefined)
    },
    onSubmit: ({ value }) => setSaved(JSON.stringify(value.city))
  })

  return (
    <>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <ComboboxField
          {...props}
          form={form}
          name="city"
          label="City"
          items={items}
          validators={
            validators ?? { onBlur: ({ value }) => (value && value === refusedCity ? "Not that city" : undefined) }
          }
        />
        <p>Outside</p>
        <button type="submit">Save</button>
        <button type="button" onClick={() => setIsRefused(true)}>
          Refuse saves
        </button>
        <button type="button" onClick={() => form.setFieldValue("city", "two")}>
          Use my city
        </button>
      </form>
      <output>{saved}</output>
    </>
  )
}

/** A disabled group of radio buttons above a field that can take focus, both of them required. */
function PlanThenCity() {
  const defaultValues: Pick<Values, "city" | "plan"> = { city: null, plan: "" }
  const form = useForm({ defaultValues })

  return (
    <>
      <RadioGroupField form={form} name="plan" label="Plan" required="Choose a plan" items={items} disabled />
      <ComboboxField form={form} name="city" label="City" required="Choose a city" items={items} />
      <button onClick={() => void form.handleSubmit()}>Save</button>
    </>
  )
}

type PairProps = { hasFirst: boolean; first?: string; checkFirst?: () => Promise<string> }

/** Two required fields, where the first can be taken away, or have a check that takes a while. */
function Pair({ hasFirst, first = "", checkFirst }: PairProps) {
  const form = useForm({ defaultValues: { first, second: "" } })

  return (
    <>
      {hasFirst && (
        <InputField
          form={form}
          name="first"
          label="First"
          required="Enter the first"
          validators={{ onSubmitAsync: checkFirst }}
        />
      )}
      <InputField form={form} name="second" label="Second" required="Enter the second" />
      <button onClick={() => void form.handleSubmit()}>Save</button>
    </>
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
      const chooseTwo = async () => user.click(await screen.findByRole("option", { name: "Two" }))
      render(<Example onSave={onSave} />)

      await user.type(screen.getByRole("textbox", { name: "Name" }), "Grace")
      await user.type(screen.getByRole("textbox", { name: "About" }), "Admiral")
      await user.type(screen.getByRole("textbox", { name: "Code" }), "5678")
      await user.selectOptions(screen.getByRole("combobox", { name: "Country" }), "two")
      await user.click(screen.getByRole("combobox", { name: "Role" }))
      await chooseTwo()
      await user.type(screen.getByRole("combobox", { name: "City" }), "tw")
      await chooseTwo()
      await user.type(screen.getByRole("combobox", { name: "Topics" }), "tw")
      await chooseTwo()
      await user.tab()
      await user.click(screen.getByRole("button", { name: /^Date/ }))
      await user.click(await screen.findByRole("button", { name: /January 20th/ }))
      await user.click(screen.getByRole("checkbox", { name: "Terms" }))
      await user.click(screen.getByRole("switch", { name: "Alerts" }))
      await user.click(screen.getByRole("radio", { name: "Two" }))
      await user.click(screen.getByRole("button", { name: "Two" }))
      getSlider().focus()
      await user.keyboard("{ArrowRight}")
      await press("Save")

      const edited: Values = {
        about: "Admiral",
        alerts: true,
        align: "two",
        city: "two",
        code: "5678",
        country: "two",
        date: new Date(2026, 0, 20),
        name: "Grace",
        plan: "two",
        role: "two",
        terms: true,
        topics: ["two"],
        volume: 1
      }

      await waitFor(() => expect(onSave).toHaveBeenCalledWith(edited))

      await press("Reset")
      await waitFor(() => expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Name" }).value).toBe(""))
      expect(screen.getByRole<HTMLInputElement>("combobox", { name: "City" }).value).toBe("")
      expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "Country" }).value).toBe("")
      expect(screen.getByRole("checkbox", { name: "Terms" }).getAttribute("aria-checked")).toBe("false")
      expect(screen.queryByText(messages.name)).toBeNull()

      // React warns here when a control switches between having a value and not having one.
      expect(reportError).not.toHaveBeenCalled()
    },
    editEveryFieldTimeout
  )

  it("keeps its value while disabled", async () => {
    const onSave = vi.fn<(values: Partial<Values>) => void>()
    render(<Example start={filled} disabled onSave={onSave} />)

    const controls = ["textbox", "combobox", "checkbox", "switch", "radio"].flatMap((role) => screen.getAllByRole(role))
    const buttons = [/^Date/, "One", "Two"].map((name) => screen.getByRole("button", { name }))

    for (const control of [...controls, ...buttons, getSlider()]) {
      expect(control.matches(":disabled, [aria-disabled='true']")).toBe(true)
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
      expect(screen.getByText("City").closest("label")?.textContent).toBe("City *")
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

  it("passes everything else in fieldProps to its field", () => {
    render(<City fieldProps={{ className: "wide", orientation: "responsive" }} />)

    const field = document.querySelector<HTMLElement>("[data-slot='field'].wide")
    expect(field?.dataset.orientation).toBe("responsive")
    expect(field?.contains(getCity())).toBe(true)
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

  it("puts a checkbox before its label, and a switch after it", async () => {
    render(<Example />)

    await press("Save")
    const checkbox = screen.getByRole("checkbox", { name: "Terms" })
    const alerts = screen.getByRole("switch", { name: "Alerts" })
    await waitFor(() => expect(getDescription(checkbox)).toEqual([messages.terms]))

    const isBefore = (first: HTMLElement, second: HTMLElement) =>
      first.compareDocumentPosition(second) === Node.DOCUMENT_POSITION_FOLLOWING

    expect(isBefore(checkbox, screen.getByText("Terms", { selector: "label *" }))).toBe(true)
    expect(isBefore(screen.getByText("Alerts", { selector: "label *" }), alerts)).toBe(true)
  })

  it("shows an error from the server, takes focus, and clears it once edited", async () => {
    render(<City start="one" />)

    await press("Refuse saves")
    await press("Save")
    await screen.findByText("The server refused it")
    await waitFor(() => expect(document.activeElement).toBe(getCity()))

    await userEvent.clear(getCity())
    await waitFor(() => expect(screen.queryByText("The server refused it")).toBeNull())
  })

  it("clears an error when the app sets a valid value", async () => {
    render(<City required="Choose a city" />)

    await leave()
    await screen.findByText("Choose a city")

    await press("Use my city")
    await waitFor(() => expect(screen.queryByText("Choose a city")).toBeNull())
  })

  it("takes focus on a first save when its error already shows", async () => {
    render(<City required="Choose a city" />)

    await leave()
    await screen.findByText("Choose a city")
    await press("Save")

    await waitFor(() => expect(document.activeElement).toBe(getCity()))
  })

  it("shows every field's error on a first save when one already shows, and focuses the first", async () => {
    render(<Pair hasFirst />)

    await userEvent.click(screen.getByRole("textbox", { name: "Second" }))
    await userEvent.tab()
    await screen.findByText("Enter the second")
    expect(screen.queryByText("Enter the first")).toBeNull()

    await press("Save")
    expect(await screen.findByText("Enter the first")).toBeTruthy()
    expect(screen.getByText("Enter the second")).toBeTruthy()
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "First" })))
  })

  it("waits for a field's own async check before it takes focus", async () => {
    const checkFirst = async () => new Promise<string>((resolve) => setTimeout(() => resolve("That one is taken"), 50))
    render(<Pair hasFirst first="Taken" checkFirst={checkFirst} />)

    await userEvent.click(screen.getByRole("textbox", { name: "Second" }))
    await userEvent.tab()
    await screen.findByText("Enter the second")

    await press("Save")
    await screen.findByText("That one is taken")
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "First" })))
  })

  it("checks a schema once it has a value, and shows the schema's message", async () => {
    const schema: StandardSchemaV1<string | null> = {
      "~standard": {
        version: 1,
        vendor: "test",
        validate: (value) => (value === "two" ? { value } : { issues: [{ message: "Only two is allowed" }] })
      }
    }

    render(<City required="Choose a city" validators={{ onBlur: schema }} />)

    await leave()
    await screen.findByText("Choose a city")

    await userEvent.type(getCity(), "on")
    await userEvent.click(await screen.findByRole("option", { name: "One" }))
    await screen.findByText("Only two is allowed")

    await userEvent.clear(getCity())
    await userEvent.type(getCity(), "tw")
    await userEvent.click(await screen.findByRole("option", { name: "Two" }))
    await waitFor(() => expect(getCity().getAttribute("aria-invalid")).not.toBe("true"))
  })

  it("passes over a disabled field when it takes focus", async () => {
    render(<Example isNameDisabled />)

    await press("Save")

    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "About" })))
    expect(screen.getByText(messages.name)).toBeTruthy()
  })

  it("passes over a disabled group of radio buttons when it takes focus", async () => {
    render(<PlanThenCity />)

    await press("Save")

    await waitFor(() => expect(document.activeElement).toBe(getCity()))
    expect(screen.getByText("Choose a plan")).toBeTruthy()
  })

  it("leaves focus alone once an invalid field is gone", async () => {
    const { rerender } = render(<Pair hasFirst />)

    rerender(<Pair hasFirst={false} />)
    await press("Save")

    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Second" })))
  })
})

/** Never rendered: type checking it proves which form values each field accepts. */
export function TypeExamples({ defaultValues }: { defaultValues: Values }) {
  const form = useForm({ defaultValues })

  return (
    <>
      <SelectField form={form} name="role" label="Example" items={items} />
      {/* @ts-expect-error A select gives null for an item that empties it, which this field can't hold. */}
      <SelectField form={form} name="country" label="Example" items={items} />
      <RadioGroupField form={form} name="country" label="Example" items={items} />
      {/* @ts-expect-error A select can't hold a list. */}
      <SelectField form={form} name="topics" label="Example" items={items} />
      {/* @ts-expect-error A select needs items. */}
      <SelectField form={form} name="role" label="Example" />
      <ComboboxField
        form={form}
        name="topics"
        label="Example"
        multiple
        items={items}
        onChange={(topics) => topics.join()}
      />
      {/* @ts-expect-error A combobox only holds a list with `multiple`. */}
      <ComboboxField form={form} name="topics" label="Example" items={items} />
      {/* @ts-expect-error With `multiple`, a combobox can't hold a single value. */}
      <ComboboxField form={form} name="city" label="Example" multiple items={items} />
      <ToggleGroupField form={form} name="topics" label="Example" multiple items={items} />
      {/* @ts-expect-error A toggle group only holds a list with `multiple`. */}
      <ToggleGroupField form={form} name="topics" label="Example" items={items} />
      {/* @ts-expect-error A checkbox can't hold text. */}
      <CheckboxField form={form} name="name" label="Example" />
      {/* @ts-expect-error A date picker can't hold a number. */}
      <DatePickerField form={form} name="volume" label="Example" />
      {/* @ts-expect-error The form owns the value. */}
      <InputField form={form} name="name" label="Example" value="Ada" />
      {/* @ts-expect-error The field links the control to its label by its id. */}
      <InputField form={form} name="name" label="Example" id="name" />
      {/* @ts-expect-error A field needs a name from its form. */}
      <InputField form={form} name="missing" label="Example" />
    </>
  )
}
