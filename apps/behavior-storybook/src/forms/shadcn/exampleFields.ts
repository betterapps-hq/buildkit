/** One value for each control, so a form can hold all of them. */
export type ExampleValues = {
  input: string
  textarea: string
  inputOtp: string
  nativeSelect: string
  select: string | null
  combobox: string | null
  comboboxChips: string[]
  datePicker: Date | null
  checkbox: boolean
  switch: boolean
  radioGroup: string | null
  toggleGroup: string | null
  slider: number
}

export type ExampleFieldName = keyof ExampleValues

/** What a form can hold before anyone fills it in. */
export type StartingValues = Partial<ExampleValues>

export const filledValues: ExampleValues = {
  input: "Ada",
  textarea: "Leave it at the front desk",
  inputOtp: "1234",
  nativeSelect: "canada",
  select: "admin",
  combobox: "london",
  comboboxChips: ["design"],
  datePicker: new Date(2026, 0, 15),
  checkbox: true,
  switch: true,
  radioGroup: "team",
  toggleGroup: "left",
  slider: 40
}

/** An untouched form. The text controls need a string from the start. */
export const emptyValues: StartingValues = { input: "", textarea: "", inputOtp: "", nativeSelect: "" }

/** What a story gives a field, whether the field is packaged or connected by hand. */
export type ExampleFieldProps<TForm> = {
  name: ExampleFieldName
  form: TForm
  isRequired: boolean
  disabled?: boolean
  hint?: string
}

type FieldText = { label: string; hint: string; requiredMessage: string }

export const fieldText = {
  input: { label: "Name", hint: "As it appears on your ID", requiredMessage: "Enter your name" },
  textarea: { label: "Delivery notes", hint: "The driver sees these", requiredMessage: "Enter delivery notes" },
  inputOtp: { label: "Code", hint: "Sent to your phone", requiredMessage: "Enter the code" },
  nativeSelect: { label: "Country", hint: "Where you pay tax", requiredMessage: "Choose a country" },
  select: { label: "Role", hint: "Sets what you can change", requiredMessage: "Choose a role" },
  combobox: { label: "City", hint: "Where you work most days", requiredMessage: "Choose a city" },
  comboboxChips: { label: "Topics", hint: "Choose as many as you like", requiredMessage: "Choose a topic" },
  datePicker: { label: "Start date", hint: "In your own time zone", requiredMessage: "Choose a start date" },
  checkbox: {
    label: "Accept the terms",
    hint: "You can read them later",
    requiredMessage: "Accept the terms to go on"
  },
  switch: { label: "Backups", hint: "Runs every night", requiredMessage: "Turn on backups to go on" },
  radioGroup: { label: "Plan", hint: "You can change plans later", requiredMessage: "Choose a plan" },
  toggleGroup: { label: "Alignment", hint: "Applies to every page", requiredMessage: "Choose an alignment" },
  slider: { label: "Volume", hint: "From 0 to 100", requiredMessage: "Choose a volume above 0" }
} satisfies { [TName in ExampleFieldName]: FieldText }

// SAFETY: fieldText has exactly these keys, which its type checks.
export const exampleFieldNames = Object.keys(fieldText) as ExampleFieldName[]

export const countries = [
  { value: "canada", label: "Canada" },
  { value: "norway", label: "Norway" }
]

export const roles = [
  { value: "admin", label: "Admin" },
  { value: "viewer", label: "Viewer" }
]

export const cities = [
  { value: "berlin", label: "Berlin" },
  { value: "lisbon", label: "Lisbon" },
  { value: "london", label: "London" }
]

export const topics = [
  { value: "design", label: "Design" },
  { value: "research", label: "Research" }
]

export const plans = [
  { value: "personal", label: "Personal" },
  { value: "team", label: "Team" },
  { value: "enterprise", label: "Enterprise", disabled: true }
]

export const alignments = [
  { value: "left", label: "Left" },
  { value: "right", label: "Right" }
]

type ExampleValue = ExampleValues[ExampleFieldName] | null | undefined

/** The error for a required field that's still empty. An empty list counts, and so does an unchecked box. */
export function getRequiredError(name: ExampleFieldName, value: ExampleValue): string | undefined {
  const isEmpty = Array.isArray(value) ? value.length === 0 : !value

  return isEmpty ? fieldText[name].requiredMessage : undefined
}

export const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long" })

/** A saved value as text, keeping null and undefined apart from an empty string. */
export function describeValue(value: ExampleValue): string {
  if (value instanceof Date) {
    return dateFormat.format(value)
  }

  return value === undefined ? "undefined" : JSON.stringify(value)
}
