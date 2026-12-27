import { Field, FluentProvider, Radio, webLightTheme, type FieldProps } from "@fluentui/react-components"
import { useForm as useTanstackForm } from "@tanstack/react-form"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState, type ReactElement } from "react"
import { Controller, useForm } from "react-hook-form"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import {
  ControlledCombobox,
  ControlledDatePicker,
  ControlledRadioGroup,
  ControlledRating,
  ControlledTimePicker,
  type ControlledDatePickerProps,
  type ControlledTimePickerProps,
  type ControlledValue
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

const cities = [
  { value: "berlin", text: "Berlin" },
  { value: "lisbon", text: "Lisbon" },
  { value: "london", text: "London", disabled: true }
]

const day = new Date(2026, 0, 15)
const nine = new Date(2026, 0, 15, 9, 0)
const ten = new Date(2026, 0, 15, 10, 0)
const times = { dateAnchor: nine, startHour: 8, endHour: 12, hourCycle: "h23" } as const

type HarnessProps<TValue> = {
  start?: TValue | null
  field?: Omit<FieldProps, "children">
  children: (control: ControlledValue<TValue>) => ReactElement
}

/** Holds a value as a form would, with buttons that change it from outside the control. */
function Harness<TValue>({ start, field, children }: HarnessProps<TValue>) {
  const [value, setValue] = useState(start)

  return (
    <FluentProvider theme={webLightTheme}>
      <Field label="Example" {...field}>
        {children({ value, onChange: setValue })}
      </Field>
      <output>{value instanceof Date ? value.toLocaleTimeString("en-GB") : JSON.stringify(value)}</output>
      <button onClick={() => setValue(start)}>Reset</button>
      <button onClick={() => setValue(null)}>Empty</button>
    </FluentProvider>
  )
}

const saved = () => screen.getByRole("status").textContent
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))

/** Changes the value from outside while focus stays in the control, as a shortcut or a server response would. */
const pressWithoutFocus = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

type ShowProps = {
  field?: Omit<FieldProps, "children">
  disabled?: boolean
  onBlur?: () => void
  onElement?: (element: HTMLElement | null) => void
}

// Every control, with the role a screen reader announces and the part of it that takes focus.
const everyControl = [
  {
    name: "ControlledCombobox",
    role: "combobox",
    focus: "combobox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string> field={field}>
        {(control) => <ControlledCombobox {...props} {...control} ref={onElement} options={cities} />}
      </Harness>
    )
  },
  {
    name: "ControlledDatePicker",
    role: "combobox",
    focus: "combobox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<Date> field={field}>
        {(control) => <ControlledDatePicker {...props} {...control} ref={onElement} />}
      </Harness>
    )
  },
  {
    name: "ControlledRadioGroup",
    role: "radiogroup",
    focus: "radio",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string> field={field}>
        {(control) => (
          <ControlledRadioGroup {...props} {...control} ref={onElement}>
            <Radio value="personal" label="Personal" />
            <Radio value="team" label="Team" />
          </ControlledRadioGroup>
        )}
      </Harness>
    )
  },
  {
    name: "ControlledRating",
    role: "radiogroup",
    focus: "radio",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<number> field={field}>
        {(control) => <ControlledRating {...props} {...control} ref={onElement} />}
      </Harness>
    )
  },
  {
    name: "ControlledTimePicker",
    role: "combobox",
    focus: "combobox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<Date> field={field}>
        {(control) => <ControlledTimePicker {...props} {...times} {...control} ref={onElement} />}
      </Harness>
    )
  }
]

const isRequired = "[required], [aria-required='true']"

/** The text a screen reader reads after a control's name, with nothing in it twice. */
function getDescription(control: HTMLElement): string[] {
  const ids = control.getAttribute("aria-describedby")?.split(" ") ?? []
  expect(ids).toEqual([...new Set(ids)])

  return ids.map((id) => document.getElementById(id)?.textContent ?? "")
}

describe.each(everyControl)("$name", ({ role, focus, show }) => {
  const getControl = () => screen.getByRole(role, { name: "Example" })

  it("takes its name and required mark from Field", () => {
    const { rerender } = render(show({}))
    expect(getControl().matches(isRequired)).toBe(false)

    rerender(show({ field: { required: true } }))

    // The name stays "Example", so a screen reader doesn't also read out the asterisk.
    expect(screen.getByText("Example").closest("label")?.textContent).toBe("Example*")
    expect(getControl().matches(isRequired)).toBe(true)
  })

  it("takes its hint and error from Field", () => {
    render(show({ field: { hint: "A hint", validationMessage: "An error" } }))

    expect(getDescription(getControl())).toEqual(["An error", "A hint"])
    expect(getControl().getAttribute("aria-invalid")).toBe("true")
  })

  it.each(["success", "warning", "none"] as const)("isn't invalid with a %s message", (validationState) => {
    render(show({ field: { validationMessage: "From the app", validationState } }))

    expect(getDescription(getControl())).toEqual(["From the app"])
    expect(getControl().getAttribute("aria-invalid")).not.toBe("true")
  })

  it("takes focus when a form focuses its element", () => {
    const elements: (HTMLElement | null)[] = []
    render(show({ onElement: (element) => void elements.push(element) }))

    elements.at(-1)?.focus()

    expect(document.activeElement).toBe(screen.getAllByRole(focus)[0])
  })

  it("reports a blur once focus leaves it, and not before", async () => {
    const user = userEvent.setup()
    const onBlur = vi.fn<() => void>()
    render(show({ onBlur }))

    for (const part of screen.getAllByRole(focus)) {
      part.focus()
    }

    expect(onBlur).not.toHaveBeenCalled()
    await user.click(screen.getByRole("button", { name: "Empty" }))

    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it("can't be changed while disabled", () => {
    render(show({ disabled: true }))

    for (const part of screen.getAllByRole(focus)) {
      // happy-dom doesn't apply a disabled fieldset to the controls inside it, which is how the rating is disabled.
      expect(part.matches(":disabled, fieldset[disabled] *")).toBe(true)
    }
  })
})

describe("ControlledCombobox", () => {
  const getInput = () => screen.getByRole<HTMLInputElement>("combobox")

  const show = (start?: string) =>
    render(
      <Harness start={start}>{(control) => <ControlledCombobox {...control} options={cities} clearable />}</Harness>
    )

  it("shows the chosen option's text, and follows the value when a form resets", async () => {
    show("berlin")
    expect(getInput().value).toBe("Berlin")

    await press("Empty")
    expect(getInput().value).toBe("")

    await press("Reset")
    expect(getInput().value).toBe("Berlin")
  })

  it("filters the options while typing, and saves the chosen one's value", async () => {
    const user = userEvent.setup()
    show()

    await user.type(getInput(), "LIS")
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Lisbon"])

    await user.click(screen.getByRole("option", { name: "Lisbon" }))
    expect(saved()).toBe('"lisbon"')
    expect(getInput().value).toBe("Lisbon")
  })

  it("empties the value when its text is cleared, and keeps what's typed next", async () => {
    const user = userEvent.setup()
    show("berlin")

    await user.clear(getInput())
    expect(saved()).toBe("null")

    await user.type(getInput(), "lo")
    expect(getInput().value).toBe("lo")
  })

  it("drops text that isn't an option when focus leaves", async () => {
    const user = userEvent.setup()
    show()

    await user.type(getInput(), "Paris")
    await user.click(screen.getByRole("status"))

    expect(getInput().value).toBe("")
  })

  it("drops what's being typed when the form sets a different value", async () => {
    const user = userEvent.setup()
    show("lisbon")

    await user.clear(getInput())
    await user.type(getInput(), "ber")
    pressWithoutFocus("Reset")

    expect(document.activeElement).toBe(getInput())
    expect(getInput().value).toBe("Lisbon")

    await user.click(getInput())
    expect(screen.getAllByRole("option")).toHaveLength(cities.length)
  })

  it("doesn't let a disabled option be chosen", async () => {
    const user = userEvent.setup()
    show("berlin")

    await user.click(getInput())
    await user.click(screen.getByRole("option", { name: "London" }))

    expect(saved()).toBe('"berlin"')
  })
})

describe("ControlledDatePicker", () => {
  const getInput = () => screen.getByRole<HTMLInputElement>("combobox")
  const formatDate = (date?: Date) => (date ? date.toLocaleDateString("en-GB") : "")
  const parseDateFromString = (text: string) => (text === "20/01/2026" ? new Date(2026, 0, 20) : null)

  /** A form that validates on blur, and so shows its error at the wrong time if a blur comes too early. */
  function Example(props: Partial<ControlledDatePickerProps> & { start: Date | null }) {
    const { start, ...pickerProps } = props
    const form = useForm<{ startsOn: Date | null }>({ defaultValues: { startsOn: start }, mode: "onTouched" })

    return (
      <FluentProvider theme={webLightTheme}>
        <Controller
          name="startsOn"
          control={form.control}
          rules={{ required: "Choose a start date" }}
          render={({ field, fieldState }) => (
            <Field label="Example" required validationMessage={fieldState.error?.message}>
              <ControlledDatePicker
                initialPickerDate={day}
                formatDate={formatDate}
                parseDateFromString={parseDateFromString}
                {...pickerProps}
                {...field}
              />
            </Field>
          )}
        />
        <button onClick={() => form.reset()}>Reset</button>
        <button onClick={() => form.setValue("startsOn", null)}>Empty</button>
      </FluentProvider>
    )
  }

  const queryError = () => screen.queryByText("Choose a start date")
  const chooseDay = (name: RegExp) => userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name }))

  it("shows the date it starts with, and follows the value when a form resets", async () => {
    render(<Example start={day} />)
    expect(getInput().value).toBe("15/01/2026")

    await press("Empty")
    expect(getInput().value).toBe("")

    await press("Reset")
    expect(getInput().value).toBe("15/01/2026")
  })

  it("doesn't show a form's error while someone is choosing, or once they have", async () => {
    render(<Example start={null} />)

    await userEvent.click(getInput())
    await waitFor(() => expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true))
    expect(queryError()).toBeNull()

    await chooseDay(/^20,/)
    expect(getInput().value).toBe("20/01/2026")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(queryError()).toBeNull()
  })

  it("shows a form's error when the calendar closes without a choice", async () => {
    render(<Example start={null} />)

    await userEvent.click(getInput())
    await waitFor(() => expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true))
    await userEvent.keyboard("{Escape}")

    await waitFor(() => expect(queryError()).toBeTruthy())
  })

  it("reports one blur for a close, after the chosen date", async () => {
    const calls: string[] = []
    const onOpenChange = vi.fn<(isOpen: boolean) => void>()

    render(
      <FluentProvider theme={webLightTheme}>
        <Field label="Example">
          <ControlledDatePicker
            value={day}
            onChange={(date) => void calls.push(`changed to ${formatDate(date ?? undefined)}`)}
            onBlur={() => void calls.push("blurred")}
            onOpenChange={onOpenChange}
          />
        </Field>
      </FluentProvider>
    )

    await userEvent.click(getInput())
    await chooseDay(/^20,/)

    await waitFor(() => expect(calls).toEqual(["changed to 20/01/2026", "blurred"]))
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it("checks a typed date after reading it, and shows the error once it's cleared", async () => {
    render(<Example start={null} allowTextInput />)

    getInput().focus()
    await userEvent.keyboard("20/01/2026")
    await userEvent.tab()
    expect(getInput().value).toBe("20/01/2026")
    expect(queryError()).toBeNull()

    await userEvent.clear(getInput())
    await userEvent.tab()
    await waitFor(() => expect(queryError()).toBeTruthy())
  })
})

describe("ControlledRadioGroup", () => {
  const getRadio = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name })

  function show() {
    const elements: (HTMLElement | null)[] = []

    render(
      <Harness<string>>
        {(control) => (
          <ControlledRadioGroup {...control} ref={(element) => void elements.push(element)}>
            <Radio value="free" label="Free" disabled />
            <Radio value="personal" label="Personal" />
            <Radio value="team" label="Team" />
          </ControlledRadioGroup>
        )}
      </Harness>
    )

    return elements
  }

  it("saves the chosen radio button's value, and can be emptied by the form", async () => {
    show()

    await userEvent.click(getRadio("Team"))
    expect(saved()).toBe('"team"')

    await press("Empty")
    expect(getRadio("Team").checked).toBe(false)
  })

  it("focuses the chosen radio button, or the first that isn't disabled", async () => {
    const elements = show()

    elements.at(-1)?.focus()
    expect(document.activeElement).toBe(getRadio("Personal"))

    await userEvent.click(getRadio("Team"))
    getRadio("Team").blur()
    elements.at(-1)?.focus()
    expect(document.activeElement).toBe(getRadio("Team"))
  })
})

describe("ControlledRating", () => {
  it("saves the chosen number, and shows no stars once it's emptied", async () => {
    render(<Harness<number>>{(control) => <ControlledRating {...control} />}</Harness>)
    const star = screen.getByRole<HTMLInputElement>("radio", { name: "4" })

    await userEvent.click(star)
    expect(saved()).toBe("4")
    expect(star.checked).toBe(true)

    await press("Empty")
    expect(screen.getAllByRole<HTMLInputElement>("radio").some((radio) => radio.checked)).toBe(false)
  })
})

describe("ControlledTimePicker", () => {
  const getInput = () => screen.getByRole<HTMLInputElement>("combobox")

  const show = () =>
    render(<Harness start={nine}>{(control) => <ControlledTimePicker {...times} {...control} />}</Harness>)

  it("shows the time it starts with, and follows the value when a form resets", async () => {
    show()
    expect(getInput().value).toBe("09:00")

    await press("Empty")
    expect(getInput().value).toBe("")

    await press("Reset")
    expect(getInput().value).toBe("09:00")
  })

  it("saves a chosen time, and null once it's cleared", async () => {
    const user = userEvent.setup()
    show()

    await user.click(getInput())
    await user.click(screen.getByRole("option", { name: "10:30" }))
    expect(saved()).toBe("10:30:00")
    expect(getInput().value).toBe("10:30")

    await user.clear(getInput())
    expect(saved()).toBe("null")
  })

  it("keeps freeform text that isn't a time, so it can be corrected", async () => {
    const user = userEvent.setup()
    const onTimeChange = vi.fn<NonNullable<ControlledTimePickerProps["onTimeChange"]>>()

    render(
      <Harness<Date>>
        {(control) => <ControlledTimePicker {...times} {...control} freeform onTimeChange={onTimeChange} />}
      </Harness>
    )

    await user.type(getInput(), "soon{Enter}")
    await user.click(screen.getByRole("status"))

    expect(getInput().value).toBe("soon")
    expect(saved()).toBe("null")
    expect(onTimeChange.mock.lastCall?.[1]).toMatchObject({ errorType: "invalid-input" })
  })

  it("drops what's being typed when the form sets a different time", async () => {
    const user = userEvent.setup()
    show()

    await user.clear(getInput())
    await user.type(getInput(), "10")
    pressWithoutFocus("Reset")

    expect(document.activeElement).toBe(getInput())
    expect(getInput().value).toBe("09:00")
  })

  it("replaces freeform text that isn't a time when the form sets one", async () => {
    const user = userEvent.setup()
    render(<Harness start={nine}>{(control) => <ControlledTimePicker {...times} {...control} freeform />}</Harness>)

    await user.clear(getInput())
    await user.type(getInput(), "soon{Enter}")
    expect(getInput().value).toBe("soon")

    await press("Reset")
    expect(getInput().value).toBe("09:00")
  })
})

type Values = {
  city: string | null
  plan: string | null
  stars: number | null
  startsAt: Date | null
  startsOn: Date | null
}

const empty: Values = { city: null, plan: null, stars: null, startsAt: null, startsOn: null }
const filled: Values = { city: "lisbon", plan: "team", stars: 3, startsAt: ten, startsOn: day }

type ExampleFormProps = { start: Values; onSave: (values: Values) => void }

function ReactHookFormExample({ start, onSave }: ExampleFormProps) {
  const form = useForm<Values>({ defaultValues: start, mode: "onTouched" })

  return (
    <form onSubmit={(event) => void form.handleSubmit((values) => onSave(values))(event)}>
      <Controller
        name="plan"
        control={form.control}
        rules={{ required: "Choose a plan" }}
        render={({ field, fieldState }) => (
          <Field label="Plan" validationMessage={fieldState.error?.message}>
            <ControlledRadioGroup {...field}>
              <Radio value="personal" label="Personal" />
              <Radio value="team" label="Team" />
            </ControlledRadioGroup>
          </Field>
        )}
      />
      <Controller
        name="city"
        control={form.control}
        render={({ field }) => <ControlledCombobox {...field} options={cities} />}
      />
      <Controller name="stars" control={form.control} render={({ field }) => <ControlledRating {...field} />} />
      <Controller
        name="startsAt"
        control={form.control}
        render={({ field }) => <ControlledTimePicker {...field} {...times} />}
      />
      <Controller name="startsOn" control={form.control} render={({ field }) => <ControlledDatePicker {...field} />} />
      <button type="submit">Save</button>
    </form>
  )
}

function TanstackFormExample({ start, onSave }: ExampleFormProps) {
  const form = useTanstackForm({
    defaultValues: start,
    onSubmit: ({ value }) => onSave(value),
    onSubmitInvalid: ({ formApi }) => {
      const form = document.getElementById(formApi.formId)
      form?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus()
    }
  })

  return (
    <form
      id={form.formId}
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <form.Field name="plan" validators={{ onBlur: ({ value }) => (value ? undefined : "Choose a plan") }}>
        {(field) => (
          <Field label="Plan" validationMessage={field.state.meta.errors[0]}>
            <ControlledRadioGroup
              name={field.name}
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            >
              <Radio value="personal" label="Personal" />
              <Radio value="team" label="Team" />
            </ControlledRadioGroup>
          </Field>
        )}
      </form.Field>
      <form.Field name="city">
        {(field) => <ControlledCombobox value={field.state.value} onChange={field.handleChange} options={cities} />}
      </form.Field>
      <form.Field name="stars">
        {(field) => <ControlledRating value={field.state.value} onChange={field.handleChange} />}
      </form.Field>
      <form.Field name="startsAt">
        {(field) => <ControlledTimePicker {...times} value={field.state.value} onChange={field.handleChange} />}
      </form.Field>
      <form.Field name="startsOn">
        {(field) => <ControlledDatePicker value={field.state.value} onChange={field.handleChange} />}
      </form.Field>
      <button type="submit">Save</button>
    </form>
  )
}

describe.each([
  { library: "React Hook Form", Example: ReactHookFormExample },
  { library: "TanStack Form", Example: TanstackFormExample }
])("in $library", ({ Example }) => {
  it("focuses a radio button and shows the error after a failed submit", async () => {
    const onSave = vi.fn<ExampleFormProps["onSave"]>()
    render(<Example start={empty} onSave={onSave} />)

    await press("Save")

    await screen.findByText("Choose a plan")
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Personal" })))
    expect(onSave).not.toHaveBeenCalled()
  })

  it("saves the values it starts with", async () => {
    const onSave = vi.fn<ExampleFormProps["onSave"]>()
    render(<Example start={filled} onSave={onSave} />)

    await press("Save")

    await waitFor(() => expect(onSave).toHaveBeenCalledWith(filled))
  })
})
