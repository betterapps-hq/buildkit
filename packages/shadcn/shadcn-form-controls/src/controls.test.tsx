import { RadioGroupItem } from "@buildkitgg/shadcn/radio-group"
import { ToggleGroupItem } from "@buildkitgg/shadcn/toggle-group"
import { useForm as useTanstackForm } from "@tanstack/react-form"
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState, type ReactElement } from "react"
import { Controller, useForm } from "react-hook-form"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import {
  ControlledCombobox,
  ControlledRadioGroup,
  ControlledSlider,
  ControlledToggleGroup,
  FormField,
  type FormFieldControlProps,
  type FormFieldProps
} from "./index.js"

afterEach(cleanup)

const cities = [
  { value: "berlin", label: "Berlin" },
  { value: "lisbon", label: "Lisbon" },
  { value: "london", label: "London", disabled: true }
]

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

// Every control, with the role a screen reader announces and the parts of it that take focus.
const everyControl = [
  {
    name: "ControlledCombobox",
    role: "combobox",
    focus: "combobox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string | null> field={field} empty={null}>
        {(binding) => <ControlledCombobox {...props} {...binding} ref={onElement} items={cities} />}
      </Harness>
    )
  },
  {
    name: "ControlledCombobox with chips",
    role: "combobox",
    focus: "combobox",
    show: ({ field, onElement, ...props }: ShowProps) => (
      <Harness<string[]> field={field} empty={[]}>
        {(binding) => <ControlledCombobox {...props} {...binding} multiple ref={onElement} items={cities} />}
      </Harness>
    )
  },
  {
    name: "ControlledRadioGroup",
    role: "radiogroup",
    focus: "radio",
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
    focus: "toggle",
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
    focus: "slider",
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

describe.each(everyControl)("$name", ({ role, focus, show }) => {
  // A hidden element has no name to find it by.
  const options = role === "slider" ? sliderOptions : {}
  const getControl = () => screen.getByRole(role, role === "slider" ? sliderOptions : { name: "Example" })

  const getParts = () =>
    focus === "toggle" ? within(getControl()).getAllByRole("button") : screen.getAllByRole(focus, options)

  it("takes its name, hint, and error from the field, and drops them again", () => {
    const { rerender } = render(show({ field: { hint: "A hint", error: "An error" } }))
    expect(getTexts(getControl(), "aria-describedby")).toEqual(["An error", "A hint"])
    expect(getControl().getAttribute("aria-invalid")).toBe("true")

    expect(getTexts(getControl(), "aria-labelledby")).toEqual(["Example"])

    rerender(show({}))
    expect(getTexts(getControl(), "aria-describedby")).toBeUndefined()
    expect(getControl().getAttribute("aria-invalid")).not.toBe("true")
  })

  it("announces that it's required only if its role can be", () => {
    render(show({ field: { required: true } }))

    const canBeRequired = role === "combobox" || role === "radiogroup"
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

type Values = { city: string | null; topics: string[]; plan: string | null; align: string | null; volume: number }

const empty: Values = { city: null, topics: [], plan: null, align: null, volume: 0 }
const filled: Values = { city: "lisbon", topics: ["berlin"], plan: "team", align: "left", volume: 40 }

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
