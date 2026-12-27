import { Button } from "@buildkitgg/shadcn/button"
import { RadioGroupItem } from "@buildkitgg/shadcn/radio-group"
import { ToggleGroupItem } from "@buildkitgg/shadcn/toggle-group"
import { useForm as useTanstackForm } from "@tanstack/react-form"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState, type ReactElement } from "react"
import { Controller, useForm } from "react-hook-form"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
  ControlledCheckbox,
  ControlledCombobox,
  ControlledDatePicker,
  ControlledInput,
  ControlledInputOTP,
  ControlledNativeSelect,
  ControlledRadioGroup,
  ControlledSelect,
  ControlledSlider,
  ControlledSwitch,
  ControlledTextarea,
  ControlledToggleGroup,
  FormField,
  type ControlledDatePickerProps,
  type ControlledInputOTPProps,
  type ControlledSelectProps,
  type FormFieldControlProps,
  type FormFieldProps
} from "./index.js"

afterEach(cleanup)

const cities = [
  { value: "berlin", label: "Berlin" },
  { value: "lisbon", label: "Lisbon" },
  { value: "london", label: "London", disabled: true }
]

const roles = [
  { value: null, label: "No role" },
  { value: "admin", label: "Admin" },
  { value: "viewer", label: "Viewer" },
  { value: "owner", label: "Owner", disabled: true }
]

const day = new Date(2026, 0, 15)

const plans = (
  <>
    <RadioGroupItem value="free" aria-label="Free" disabled />
    <RadioGroupItem value="personal" aria-label="Personal" />
    <RadioGroupItem value="team" aria-label="Team" />
  </>
)

const alignments = (
  <>
    <ToggleGroupItem value="left">Left</ToggleGroupItem>
    <ToggleGroupItem value="right">Right</ToggleGroupItem>
  </>
)

type Binding<TValue> = FormFieldControlProps & {
  value: TValue | undefined
  onChange: (value: TValue) => void
}

type HarnessProps<TValue> = {
  start?: TValue
  empty: TValue
  field?: Partial<FormFieldProps>
  children: (binding: Binding<TValue>) => ReactElement
}

/** Holds a value as a form would, with buttons that change it from outside the control. */
function Harness<TValue>({ start, empty, field, children }: HarnessProps<TValue>) {
  const [value, setValue] = useState(start)

  return (
    <>
      <FormField label="Example" {...field}>
        {(control) => children({ ...control, value, onChange: setValue })}
      </FormField>
      <output>{JSON.stringify(value)}</output>
      <button onClick={() => setValue(start)}>Reset</button>
      <button onClick={() => setValue(empty)}>Empty</button>
    </>
  )
}

const saved = () => document.querySelector("output")?.textContent
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))

/** Changes the value from outside while focus stays in the control, as a shortcut or a server response would. */
const pressWithoutFocus = (name: string) => fireEvent.click(screen.getByText(name))

// Base UI hides a slider's thumb until the browser lays it out, which happy-dom doesn't do.
const sliderOptions = { hidden: true }

const isDisabled = (element: HTMLElement) => element.matches(":disabled, [aria-disabled='true']")

type ShowProps = {
  field?: Partial<FormFieldProps>
  disabled?: boolean
  onBlur?: () => void
  onElement?: (element: HTMLElement | null) => void
}

type ControlCase = {
  name: string
  /** What a screen reader announces. */
  role: "button" | "checkbox" | "combobox" | "group" | "radiogroup" | "slider" | "switch" | "textbox"
  /** The items that take focus, for a group. Any other control takes it itself. */
  itemRole?: "button" | "radio"
  /** What the control reads out after its label. */
  valueText?: string
  show: (props: ShowProps) => ReactElement
}

const everyControl: ControlCase[] = [
  {
    name: "ControlledInput",
    role: "textbox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string> field={field} empty={""}>
        {(binding) => <ControlledInput {...props} {...binding} ref={onElement} />}
      </Harness>
    )
  },
  {
    name: "ControlledTextarea",
    role: "textbox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string> field={field} empty={""}>
        {(binding) => <ControlledTextarea {...props} {...binding} ref={onElement} />}
      </Harness>
    )
  },
  {
    name: "ControlledNativeSelect",
    role: "combobox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string> field={field} empty={""}>
        {(binding) => <ControlledNativeSelect {...props} {...binding} ref={onElement} items={cities} />}
      </Harness>
    )
  },
  {
    name: "ControlledCheckbox",
    role: "checkbox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<boolean> field={field} empty={false}>
        {(binding) => <ControlledCheckbox {...props} {...binding} ref={onElement} />}
      </Harness>
    )
  },
  {
    name: "ControlledSwitch",
    role: "switch",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<boolean> field={field} empty={false}>
        {(binding) => <ControlledSwitch {...props} {...binding} ref={onElement} />}
      </Harness>
    )
  },
  {
    name: "ControlledCombobox",
    role: "combobox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string | null> field={field} empty={null}>
        {(binding) => <ControlledCombobox {...props} {...binding} ref={onElement} items={cities} />}
      </Harness>
    )
  },
  {
    name: "ControlledCombobox with chips",
    role: "combobox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string[]> field={field} empty={[]}>
        {(binding) => <ControlledCombobox {...props} {...binding} multiple ref={onElement} items={cities} />}
      </Harness>
    )
  },
  {
    name: "ControlledDatePicker",
    role: "button",
    valueText: "Choose a date",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<Date | null> field={field} empty={null}>
        {(binding) => <ControlledDatePicker {...props} {...binding} ref={onElement} />}
      </Harness>
    )
  },
  {
    name: "ControlledInputOTP",
    role: "textbox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string> field={field} empty="">
        {(binding) => <ControlledInputOTP {...props} {...binding} ref={onElement} maxLength={4} />}
      </Harness>
    )
  },
  {
    name: "ControlledSelect",
    role: "combobox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string | null> field={field} empty={null}>
        {(binding) => <ControlledSelect {...props} {...binding} ref={onElement} items={roles} />}
      </Harness>
    )
  },
  {
    name: "ControlledRadioGroup",
    role: "radiogroup",
    itemRole: "radio",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string | null> field={field} empty={null}>
        {(binding) => (
          <ControlledRadioGroup {...props} {...binding} ref={onElement}>
            <RadioGroupItem value="personal" aria-label="Personal" />
            <RadioGroupItem value="team" aria-label="Team" />
          </ControlledRadioGroup>
        )}
      </Harness>
    )
  },
  {
    name: "ControlledToggleGroup",
    role: "group",
    itemRole: "button",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string | null> field={field} empty={null}>
        {(binding) => (
          <ControlledToggleGroup {...props} {...binding} ref={onElement}>
            {alignments}
          </ControlledToggleGroup>
        )}
      </Harness>
    )
  },
  {
    name: "ControlledSlider",
    role: "slider",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<number> field={field} empty={0}>
        {(binding) => <ControlledSlider {...props} {...binding} ref={onElement} />}
      </Harness>
    )
  }
]

/** The text of the elements that name or describe a control. */
const getTexts = (control: HTMLElement, attribute: "aria-describedby" | "aria-labelledby") =>
  control
    .getAttribute(attribute)
    ?.split(" ")
    .map((id) => document.getElementById(id)?.textContent)

describe.each(everyControl)("$name", ({ role, itemRole, valueText, show }) => {
  // A hidden element has no name to find it by.
  const getControl = () => screen.getByRole(role, role === "slider" ? sliderOptions : { name: /^Example/ })

  const getParts = () => (itemRole ? within(getControl()).getAllByRole(itemRole) : [getControl()])

  it("takes its name, hint, and error from the field, and drops them again", () => {
    const { rerender } = render(show({ field: { hint: "A hint", error: "An error" } }))
    expect(getTexts(getControl(), "aria-describedby")).toEqual(["An error", "A hint"])
    expect(getControl().getAttribute("aria-invalid")).toBe("true")

    expect(getTexts(getControl(), "aria-labelledby")).toEqual(["Example", valueText].filter(Boolean))
    expect(getParts().every((part) => part.matches("[aria-invalid='true']"))).toBe(true)

    rerender(show({}))
    expect(getTexts(getControl(), "aria-describedby")).toBeUndefined()
    expect(getControl().getAttribute("aria-invalid")).not.toBe("true")
    expect(getParts().some((part) => part.matches("[aria-invalid='true']"))).toBe(false)
  })

  it("announces that it's required only if its role can be", () => {
    render(show({ field: { required: true } }))

    const canBeRequired = ["checkbox", "combobox", "radiogroup", "switch", "textbox"].includes(role)
    expect(document.querySelectorAll("[aria-required]")).toHaveLength(canBeRequired ? 1 : 0)
    expect(getControl().matches("[aria-required='true']")).toBe(canBeRequired)
  })

  it("takes focus when a form focuses its element", () => {
    const elements: (HTMLElement | null)[] = []
    render(show({ onElement: (element) => void elements.push(element) }))

    elements.at(-1)?.focus()

    expect(document.activeElement).toBe(getParts()[0])
  })

  it("reports a blur once focus leaves it, and not before", async () => {
    const user = userEvent.setup()
    const onBlur = vi.fn<() => void>()
    render(show({ onBlur }))

    for (const part of getParts()) {
      part.focus()
    }

    expect(onBlur).not.toHaveBeenCalled()
    await user.click(screen.getByRole("button", { name: "Empty" }))

    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it("can't be changed while disabled", () => {
    render(show({ disabled: true }))

    expect(getParts().every(isDisabled)).toBe(true)
  })
})

describe("ControlledInput and ControlledTextarea", () => {
  const controls = [
    ["ControlledInput", ControlledInput],
    ["ControlledTextarea", ControlledTextarea]
  ] as const

  it.each(controls)("%s gives its text, and follows the value when a form resets", async (_, Control) => {
    render(<Harness<string> empty="">{(binding) => <Control {...binding} />}</Harness>)
    const input = screen.getByRole<HTMLInputElement>("textbox")

    // A form often starts without a value, which must still leave React in charge of the text.
    expect(input.value).toBe("")

    await userEvent.type(input, "Ada")
    expect(saved()).toBe('"Ada"')

    await press("Reset")
    expect(input.value).toBe("")
  })
})

describe("ControlledCheckbox and ControlledSwitch", () => {
  const controls = [
    ["ControlledCheckbox", ControlledCheckbox, "checkbox"],
    ["ControlledSwitch", ControlledSwitch, "switch"]
  ] as const

  it.each(controls)("%s gives true or false, and follows the value when a form resets", async (_, Control, role) => {
    render(<Harness<boolean> empty={false}>{(binding) => <Control {...binding} />}</Harness>)
    const box = screen.getByRole(role, { name: "Example" })
    expect(box.getAttribute("aria-checked")).toBe("false")

    await userEvent.click(box)
    expect(saved()).toBe("true")
    expect(box.getAttribute("aria-checked")).toBe("true")

    await press("Reset")
    expect(box.getAttribute("aria-checked")).toBe("false")
  })
})

describe("ControlledNativeSelect", () => {
  const getSelect = () => screen.getByRole<HTMLSelectElement>("combobox")

  const getLabels = () =>
    within(getSelect())
      .getAllByRole("option")
      .map((option) => option.textContent)

  it("starts on its placeholder, and is empty again when that's chosen", async () => {
    render(
      <Harness<string> empty="">
        {(binding) => <ControlledNativeSelect {...binding} items={cities} placeholder="Choose a city" />}
      </Harness>
    )

    expect(getLabels()).toEqual(["Choose a city", "Berlin", "Lisbon", "London"])
    expect(getSelect().value).toBe("")
    expect(within(getSelect()).getByRole<HTMLOptionElement>("option", { name: "London" }).disabled).toBe(true)

    await userEvent.selectOptions(getSelect(), "lisbon")
    expect(saved()).toBe('"lisbon"')

    await userEvent.selectOptions(getSelect(), "")
    expect(saved()).toBe('""')
  })

  it("shows its children in place of items", () => {
    render(
      <Harness<string> start="porto" empty="">
        {(binding) => (
          <ControlledNativeSelect {...binding}>
            <option value="porto">Porto</option>
          </ControlledNativeSelect>
        )}
      </Harness>
    )

    expect(getLabels()).toEqual(["", "Porto"])
    expect(getSelect().value).toBe("porto")
  })
})

describe("ControlledCombobox", () => {
  const getInput = () => screen.getByRole<HTMLInputElement>("combobox")

  const show = (start: string | null = null) =>
    render(
      <Harness start={start} empty={null}>
        {(binding) => <ControlledCombobox {...binding} items={cities} emptyMessage="No cities" />}
      </Harness>
    )

  it("shows the chosen item's label, and follows the value when a form resets", async () => {
    show("berlin")
    expect(getInput().value).toBe("Berlin")

    await press("Empty")
    expect(getInput().value).toBe("")

    await press("Reset")
    expect(getInput().value).toBe("Berlin")
  })

  it("filters the items while typing, and saves the chosen one's value", async () => {
    const user = userEvent.setup()
    show()

    await user.type(getInput(), "LIS")
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Lisbon"])

    await user.click(screen.getByRole("option", { name: "Lisbon" }))
    expect(saved()).toBe('"lisbon"')
    expect(getInput().value).toBe("Lisbon")
  })

  it("empties the value when its text is cleared, and says when nothing matches", async () => {
    const user = userEvent.setup()
    show("berlin")

    await user.clear(getInput())
    expect(saved()).toBe("null")

    await user.type(getInput(), "Paris")
    expect(screen.getByText("No cities")).toBeTruthy()
  })

  it("drops text that isn't an item when focus leaves", async () => {
    const user = userEvent.setup()
    show()

    await user.type(getInput(), "Paris")
    await user.tab()

    await waitFor(() => expect(getInput().value).toBe(""))
    expect(saved()).toBe("null")
  })

  it("drops what's being typed when the form sets a different value", async () => {
    const user = userEvent.setup()
    show("lisbon")

    await user.clear(getInput())
    await user.type(getInput(), "ber")
    pressWithoutFocus("Reset")

    await waitFor(() => expect(getInput().value).toBe("Lisbon"))
  })

  it("names its arrow button, which opens the list", async () => {
    render(
      <Harness<string | null> empty={null}>
        {(binding) => <ControlledCombobox {...binding} items={cities} triggerLabel="Show cities" />}
      </Harness>
    )

    await press("Show cities")
    expect(screen.getAllByRole("option")).toHaveLength(cities.length)
  })

  it("doesn't let a disabled item be chosen", async () => {
    const user = userEvent.setup()
    show("berlin")

    await user.click(getInput())
    await user.click(screen.getByRole("option", { name: "London" }))

    expect(saved()).toBe('"berlin"')
  })
})

describe("ControlledCombobox with chips", () => {
  const show = (start: string[], getRemoveLabel?: (label: string) => string) =>
    render(
      <Harness start={start} empty={[]}>
        {(binding) => <ControlledCombobox {...binding} multiple items={cities} getRemoveLabel={getRemoveLabel} />}
      </Harness>
    )

  it("adds each chosen item's value after the others", async () => {
    const user = userEvent.setup()
    show(["lisbon"])

    await user.click(screen.getByRole("combobox"))
    await user.click(screen.getByRole("option", { name: "Berlin" }))

    expect(saved()).toBe('["lisbon","berlin"]')
  })

  it("names each remove button after its chip", async () => {
    show(["lisbon", "berlin"])

    await press("Remove Lisbon")
    expect(saved()).toBe('["berlin"]')
    expect(screen.queryByRole("button", { name: "Remove Lisbon" })).toBeNull()

    await press("Reset")
    expect(screen.getByRole("button", { name: "Remove Lisbon" })).toBeTruthy()
  })

  it("takes the remove button's name in another language", () => {
    show(["lisbon"], (label) => `${label} entfernen`)

    expect(screen.getByRole("button", { name: "Lisbon entfernen" })).toBeTruthy()
  })

  it("keeps a value that isn't in the list", async () => {
    show(["paris", "berlin"])

    await press("Remove Berlin")
    expect(saved()).toBe('["paris"]')
  })
})

describe("ControlledDatePicker", () => {
  const getButton = () => screen.getByRole("button", { name: /^Example/ })
  const clickDay = (name: RegExp) => userEvent.click(screen.getByRole("button", { name }))

  type ShowDatePickerProps = Pick<ControlledDatePickerProps, "calendarProps" | "formatDate" | "onBlur"> & {
    start?: Date
    required?: boolean
  }

  const show = ({ start, required, ...props }: ShowDatePickerProps = {}) =>
    render(
      <Harness<Date | null> start={start} empty={null} field={{ required }}>
        {(binding) => (
          <ControlledDatePicker {...props} {...binding} calendarProps={{ defaultMonth: day, ...props.calendarProps }} />
        )}
      </Harness>
    )

  const savedDay = (date: Date) => JSON.stringify(date)

  it("writes the chosen date after its label, and follows the value when a form resets", async () => {
    show({ start: day, formatDate: (date) => `Day ${date.getDate()}` })
    expect(getButton().textContent).toBe("Day 15")
    expect(getTexts(getButton(), "aria-labelledby")).toEqual(["Example", "Day 15"])

    await press("Empty")
    expect(getButton().textContent).toBe("Choose a date")

    await press("Reset")
    expect(getButton().textContent).toBe("Day 15")
  })

  it("writes the long date in the browser's language by default", () => {
    show({ start: day })

    expect(getButton().textContent).toBe(day.toLocaleDateString(undefined, { dateStyle: "long" }))
  })

  it("saves the chosen day, then closes the calendar", async () => {
    show()

    await userEvent.click(getButton())
    expect(screen.getByRole("dialog", { name: "Example" })).toBeTruthy()

    await clickDay(/January 20th/)
    expect(saved()).toBe(savedDay(new Date(2026, 0, 20)))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("opens on the chosen day, moves with the arrow keys, and gives focus back to the button", async () => {
    show({ start: day })
    getButton().focus()

    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(document.activeElement?.getAttribute("aria-label")).toMatch(/January 15th/))

    await userEvent.keyboard("{ArrowRight}{ArrowDown}")
    expect(document.activeElement?.getAttribute("aria-label")).toMatch(/January 23rd/)

    await userEvent.keyboard("{Enter}")
    expect(saved()).toBe(savedDay(new Date(2026, 0, 23)))
    await waitFor(() => expect(document.activeElement).toBe(getButton()))
  })

  it("empties an optional field when the same day is chosen again, and keeps it in a required one", async () => {
    const { unmount } = show({ start: day })
    await userEvent.click(getButton())
    await clickDay(/January 15th/)
    expect(saved()).toBe("null")
    unmount()

    show({ start: day, required: true })
    await userEvent.click(getButton())
    await clickDay(/January 15th/)
    expect(saved()).toBe(savedDay(day))
  })

  it("reports a blur when the calendar closes, not when it opens", async () => {
    const onBlur = vi.fn<() => void>()
    show({ onBlur })

    await userEvent.click(getButton())
    screen.getByRole("button", { name: /January 20th/ }).focus()
    expect(onBlur).not.toHaveBeenCalled()

    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(onBlur).toHaveBeenCalled())
  })

  it("shows a form's error as soon as choosing the same day empties the field", async () => {
    function Example() {
      const form = useForm<{ startsOn: Date | null }>({ defaultValues: { startsOn: day }, mode: "onTouched" })

      return (
        <Controller
          name="startsOn"
          control={form.control}
          rules={{ required: "Choose a start date" }}
          render={({ field, fieldState }) => (
            <FormField label="Example" error={fieldState.error?.message}>
              {(control) => <ControlledDatePicker {...field} {...control} />}
            </FormField>
          )}
        />
      )
    }

    render(<Example />)
    await userEvent.click(getButton())
    expect(screen.queryByText("Choose a start date")).toBeNull()

    await clickDay(/January 15th/)
    expect(await screen.findByText("Choose a start date")).toBeTruthy()
  })

  it("looks like shadcn's outline button", () => {
    show()
    render(<Button variant="outline">Outline</Button>)

    expect(getButton().className).toBe(screen.getByRole("button", { name: "Outline" }).className)
  })

  it("passes options to the calendar", async () => {
    show({ calendarProps: { disabled: { before: day } } })

    await userEvent.click(getButton())

    expect(screen.getByRole("button", { name: /January 14th/ }).matches(":disabled")).toBe(true)
  })
})

describe("ControlledInputOTP", () => {
  const getInput = () => screen.getByRole<HTMLInputElement>("textbox")
  const getSlots = () => [...document.querySelectorAll<HTMLElement>("[data-slot='input-otp-slot']")]

  const show = (props: Partial<ControlledInputOTPProps> = {}, field?: Partial<FormFieldProps>) =>
    render(
      <Harness<string> field={field} empty="">
        {(binding) => <ControlledInputOTP {...props} {...binding} maxLength={6} />}
      </Harness>
    )

  it("saves what's typed, and shows it in the slots", async () => {
    show()

    await userEvent.type(getInput(), "123")
    expect(saved()).toBe('"123"')
    expect(getSlots().map((slot) => slot.textContent)).toEqual(["1", "2", "3", "", "", ""])

    await press("Empty")
    expect(getSlots().every((slot) => slot.textContent === "")).toBe(true)
  })

  it("marks its slots invalid with the field, and passes focus from them to the input", () => {
    show({}, { error: "Enter the code" })
    expect(getSlots().every((slot) => slot.matches("[aria-invalid='true']"))).toBe(true)

    // What a form does to focus its first invalid control.
    document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus()
    expect(document.activeElement).toBe(getInput())
  })

  it("splits its slots into groups", () => {
    show({ groupSize: 4 })
    const groups = [...document.querySelectorAll("[data-slot='input-otp-group']")]

    expect(groups.map((group) => group.childElementCount)).toEqual([4, 2])
    expect(screen.getAllByRole("separator")).toHaveLength(1)
  })
})

describe("ControlledSelect", () => {
  const getTrigger = () => screen.getByRole("combobox")
  const getText = () => document.querySelector("[data-slot='select-value']")?.textContent
  const choose = (name: string) => userEvent.click(screen.getByRole("option", { name }))

  const show = (props: Partial<ControlledSelectProps> = {}, start?: string) =>
    render(
      <Harness<string | null> start={start} empty={null}>
        {(binding) => <ControlledSelect {...props} {...binding} items={props.items ?? roles} />}
      </Harness>
    )

  it("shows the chosen item's label, and follows the value when a form resets", async () => {
    show({}, "admin")
    expect(getText()).toBe("Admin")

    await press("Empty")
    expect(getText()).toBe("No role")

    await press("Reset")
    expect(getText()).toBe("Admin")
  })

  it("shows its placeholder while nothing is chosen", () => {
    show({ items: roles.slice(1), placeholder: "Choose a role" })

    expect(getText()).toBe("Choose a role")
  })

  it("saves the chosen item's value, and null for the item that empties it", async () => {
    show()

    await userEvent.click(getTrigger())
    await choose("Viewer")
    expect(saved()).toBe('"viewer"')

    await userEvent.click(getTrigger())
    await choose("No role")
    expect(saved()).toBe("null")
  })

  it("reports a blur when its list closes, not when it opens", async () => {
    const onBlur = vi.fn<() => void>()
    show({ onBlur })

    await userEvent.click(getTrigger())
    screen.getByRole("option", { name: "Admin" }).focus()
    expect(onBlur).not.toHaveBeenCalled()

    await choose("Admin")
    await waitFor(() => expect(onBlur).toHaveBeenCalled())
  })

  it("doesn't let a disabled item be chosen", async () => {
    show({}, "admin")

    await userEvent.click(getTrigger())

    expect(screen.getByRole("option", { name: "Owner" }).getAttribute("aria-disabled")).toBe("true")
  })
})

describe("ControlledRadioGroup", () => {
  const getRadio = (name: string) => screen.getByRole("radio", { name })
  const isChecked = (name: string) => getRadio(name).getAttribute("aria-checked") === "true"

  it("saves the chosen item's value, and can be emptied by the form", async () => {
    render(
      <Harness<string | null> empty={null}>
        {(binding) => <ControlledRadioGroup {...binding}>{plans}</ControlledRadioGroup>}
      </Harness>
    )

    await userEvent.click(getRadio("Team"))
    expect(saved()).toBe('"team"')
    expect(isChecked("Team")).toBe(true)

    await press("Empty")
    expect(isChecked("Team")).toBe(false)
  })

  it("focuses the chosen item, or the first that isn't disabled", async () => {
    const elements: (HTMLElement | null)[] = []

    render(
      <Harness<string | null> empty={null}>
        {(binding) => (
          <ControlledRadioGroup {...binding} ref={(element) => void elements.push(element)}>
            {plans}
          </ControlledRadioGroup>
        )}
      </Harness>
    )

    elements.at(-1)?.focus()
    expect(document.activeElement).toBe(getRadio("Personal"))
    expect(saved()).toBe("")

    await userEvent.click(getRadio("Team"))
    getRadio("Team").blur()
    elements.at(-1)?.focus()
    expect(document.activeElement).toBe(getRadio("Team"))
  })

  it("builds radio buttons from items, each named by its label", async () => {
    render(<Harness<string> empty="">{(binding) => <ControlledRadioGroup {...binding} items={cities} />}</Harness>)

    await userEvent.click(screen.getByText("Lisbon"))
    expect(saved()).toBe('"lisbon"')
    expect(screen.getByRole("radio", { name: "Lisbon" }).getAttribute("aria-checked")).toBe("true")

    await userEvent.click(screen.getByText("London"))
    expect(saved()).toBe('"lisbon"')
  })
})

describe("ControlledToggleGroup", () => {
  it("saves one item's value, and null once it's turned off", async () => {
    render(
      <Harness<string | null> empty={null}>
        {(binding) => <ControlledToggleGroup {...binding}>{alignments}</ControlledToggleGroup>}
      </Harness>
    )

    await press("Left")
    expect(saved()).toBe('"left"')

    await press("Right")
    expect(saved()).toBe('"right"')
    expect(screen.getByRole("button", { name: "Left" }).getAttribute("aria-pressed")).toBe("false")

    await press("Right")
    expect(saved()).toBe("null")
  })

  it("saves a list of values with multiple", async () => {
    render(
      <Harness<string[]> empty={[]}>
        {(binding) => (
          <ControlledToggleGroup {...binding} multiple>
            {alignments}
          </ControlledToggleGroup>
        )}
      </Harness>
    )

    await press("Left")
    await press("Right")
    expect(saved()).toBe('["left","right"]')

    await press("Left")
    expect(saved()).toBe('["right"]')
  })

  it("builds buttons from items", async () => {
    render(
      <Harness<string | null> empty={null}>
        {(binding) => <ControlledToggleGroup {...binding} items={cities} />}
      </Harness>
    )

    await press("Lisbon")
    expect(saved()).toBe('"lisbon"')
    expect(isDisabled(screen.getByRole("button", { name: "London" }))).toBe(true)
  })
})

describe("ControlledSlider", () => {
  const getThumb = () => screen.getByRole<HTMLInputElement>("slider", sliderOptions)

  it("has one thumb, which saves a number and follows the form's value", async () => {
    const user = userEvent.setup()

    render(
      <Harness start={40} empty={0}>
        {(binding) => <ControlledSlider {...binding} />}
      </Harness>
    )

    expect(getThumb().value).toBe("40")

    getThumb().focus()
    await user.keyboard("{ArrowRight}")
    expect(saved()).toBe("41")

    await press("Reset")
    expect(getThumb().value).toBe("40")
  })

  it("shows its lowest value while the form has none, without saving it", () => {
    render(<Harness<number> empty={0}>{(binding) => <ControlledSlider {...binding} min={10} />}</Harness>)

    expect(getThumb().value).toBe("10")
    expect(saved()).toBe("")
  })
})

type Values = {
  code: string
  city: string | null
  topics: string[]
  role: string | null
  startsOn: Date | null
  plan: string | null
  align: string | null
  volume: number
}

const empty: Values = {
  code: "",
  city: null,
  topics: [],
  role: null,
  startsOn: null,
  plan: null,
  align: null,
  volume: 0
}

const filled: Values = {
  code: "1234",
  city: "lisbon",
  topics: ["berlin"],
  role: "admin",
  startsOn: day,
  plan: "team",
  align: "left",
  volume: 40
}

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
          <FormField label="Plan" error={fieldState.error?.message}>
            {(control) => (
              <ControlledRadioGroup {...field} {...control}>
                {plans}
              </ControlledRadioGroup>
            )}
          </FormField>
        )}
      />
      <Controller
        name="city"
        control={form.control}
        render={({ field }) => (
          <FormField label="City">
            {(control) => <ControlledCombobox {...field} {...control} items={cities} />}
          </FormField>
        )}
      />
      <Controller
        name="topics"
        control={form.control}
        render={({ field }) => (
          <FormField label="Topics">
            {(control) => <ControlledCombobox {...field} {...control} multiple items={cities} />}
          </FormField>
        )}
      />
      <Controller
        name="code"
        control={form.control}
        render={({ field }) => (
          <FormField label="Code">
            {(control) => <ControlledInputOTP {...field} {...control} maxLength={4} />}
          </FormField>
        )}
      />
      <Controller
        name="role"
        control={form.control}
        render={({ field }) => (
          <FormField label="Role">{(control) => <ControlledSelect {...field} {...control} items={roles} />}</FormField>
        )}
      />
      <Controller
        name="startsOn"
        control={form.control}
        render={({ field }) => (
          <FormField label="Start date">{(control) => <ControlledDatePicker {...field} {...control} />}</FormField>
        )}
      />
      <Controller
        name="align"
        control={form.control}
        render={({ field }) => (
          <FormField label="Alignment">
            {(control) => (
              <ControlledToggleGroup {...field} {...control}>
                {alignments}
              </ControlledToggleGroup>
            )}
          </FormField>
        )}
      />
      <Controller
        name="volume"
        control={form.control}
        render={({ field }) => (
          <FormField label="Volume">{(control) => <ControlledSlider {...field} {...control} />}</FormField>
        )}
      />
      <button type="submit">Save</button>
    </form>
  )
}

function TanstackFormExample({ start, onSave }: ExampleFormProps) {
  const form = useTanstackForm({
    defaultValues: start,
    onSubmit: ({ value }) => onSave(value),
    onSubmitInvalid: ({ formApi }) => {
      document.getElementById(formApi.formId)?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus()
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
          <FormField label="Plan" error={field.state.meta.errors[0]}>
            {(control) => (
              <ControlledRadioGroup
                {...control}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              >
                {plans}
              </ControlledRadioGroup>
            )}
          </FormField>
        )}
      </form.Field>
      <form.Field name="city">
        {(field) => (
          <FormField label="City">
            {(control) => (
              <ControlledCombobox
                {...control}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                items={cities}
              />
            )}
          </FormField>
        )}
      </form.Field>
      <form.Field name="topics">
        {(field) => (
          <FormField label="Topics">
            {(control) => (
              <ControlledCombobox
                {...control}
                multiple
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                items={cities}
              />
            )}
          </FormField>
        )}
      </form.Field>
      <form.Field name="code">
        {(field) => (
          <FormField label="Code">
            {(control) => (
              <ControlledInputOTP
                {...control}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                maxLength={4}
              />
            )}
          </FormField>
        )}
      </form.Field>
      <form.Field name="role">
        {(field) => (
          <FormField label="Role">
            {(control) => (
              <ControlledSelect
                {...control}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                items={roles}
              />
            )}
          </FormField>
        )}
      </form.Field>
      <form.Field name="startsOn">
        {(field) => (
          <FormField label="Start date">
            {(control) => (
              <ControlledDatePicker
                {...control}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              />
            )}
          </FormField>
        )}
      </form.Field>
      <form.Field name="align">
        {(field) => (
          <FormField label="Alignment">
            {(control) => (
              <ControlledToggleGroup
                {...control}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              >
                {alignments}
              </ControlledToggleGroup>
            )}
          </FormField>
        )}
      </form.Field>
      <form.Field name="volume">
        {(field) => (
          <FormField label="Volume">
            {(control) => (
              <ControlledSlider
                {...control}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              />
            )}
          </FormField>
        )}
      </form.Field>
      <button type="submit">Save</button>
    </form>
  )
}

describe.each([
  { library: "React Hook Form", Example: ReactHookFormExample },
  { library: "TanStack Form", Example: TanstackFormExample }
])("In $library", ({ Example }) => {
  it("saves every control's starting value unchanged", async () => {
    const onSave = vi.fn<(values: Values) => void>()
    render(<Example start={filled} onSave={onSave} />)

    await press("Save")

    await waitFor(() => expect(onSave).toHaveBeenCalledWith(filled))
  })

  it("focuses an invalid control after a failed submit, then saves the correction", async () => {
    const onSave = vi.fn<(values: Values) => void>()
    render(<Example start={empty} onSave={onSave} />)

    await press("Save")
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Personal" })))
    expect(screen.getByRole("alert").textContent).toBe("Choose a plan")
    expect(onSave).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole("radio", { name: "Team" }))
    await press("Save")

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ ...empty, plan: "team" }))
  })
})
