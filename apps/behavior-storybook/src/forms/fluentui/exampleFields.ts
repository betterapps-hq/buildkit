import type { FieldProps } from "@fluentui/react-components"

/** One value for each control, so a form can hold all of them. */
export type ExampleValues = {
  checkbox: boolean
  combobox: string | null
  datePicker: Date | null
  dropdown: string | null
  input: string
  radioGroup: string
  rating: number
  slider: number
  spinButton: number | null
  switch: boolean
  tagPicker: string[]
  textarea: string
  timePicker: Date | null
}

export type ExampleFieldName = keyof ExampleValues

export const exampleFieldNames = [
  "checkbox",
  "combobox",
  "datePicker",
  "dropdown",
  "input",
  "radioGroup",
  "rating",
  "slider",
  "spinButton",
  "switch",
  "tagPicker",
  "textarea",
  "timePicker"
] as const satisfies readonly ExampleFieldName[]

/** The controls that take more than passing on a value, so the examples also connect them to each form by hand. */
export const handConnectedFieldNames = [
  "combobox",
  "datePicker",
  "dropdown",
  "radioGroup",
  "rating",
  "spinButton",
  "tagPicker",
  "timePicker"
] as const satisfies readonly ExampleFieldName[]

export type HandConnectedFieldName = (typeof handConnectedFieldNames)[number]

/** What a form can hold before anyone fills it in. */
export type StartingValues = Partial<ExampleValues>

export const filledValues: ExampleValues = {
  checkbox: true,
  combobox: "london",
  datePicker: new Date(2026, 0, 15),
  dropdown: "editor",
  input: "Ada Lovelace",
  radioGroup: "team",
  rating: 3,
  slider: 40,
  spinButton: 3,
  switch: true,
  tagPicker: ["design"],
  textarea: "Wrote the first published program.",
  timePicker: new Date(2026, 0, 15, 9, 0)
}

export const fieldLabels = {
  checkbox: "I accept the terms",
  combobox: "City",
  datePicker: "Start date",
  dropdown: "Role",
  input: "Name",
  radioGroup: "Plan",
  rating: "Rating",
  slider: "Volume",
  spinButton: "Seats",
  switch: "Email alerts",
  tagPicker: "Topics",
  textarea: "About you",
  timePicker: "Start time"
} satisfies { [TName in ExampleFieldName]: string }

export const requiredMessages = {
  checkbox: "Accept the terms to continue",
  combobox: "Choose a city",
  datePicker: "Choose a start date",
  dropdown: "Choose a role",
  input: "Enter your name",
  radioGroup: "Choose a plan",
  rating: "Choose a rating",
  slider: "Set the volume",
  spinButton: "Enter the number of seats",
  switch: "Turn on email alerts to continue",
  tagPicker: "Choose at least one topic",
  textarea: "Tell us about yourself",
  timePicker: "Choose a start time"
} satisfies { [TName in ExampleFieldName]: string }

export const fieldHints = {
  checkbox: "You can read them again in settings",
  combobox: "Where you work most days",
  datePicker: "Your first day in the office",
  dropdown: "Owners are set by an administrator",
  input: "As it appears on your passport",
  radioGroup: "You can change plans later",
  rating: "Out of 5 stars",
  slider: "From 0 to 100",
  spinButton: "One for each person on your team",
  switch: "Sent once a day",
  tagPicker: "Choose as many as you like",
  textarea: "A sentence or two",
  timePicker: "In your own time zone"
} satisfies { [TName in ExampleFieldName]: string }

export const cities = [
  { value: "berlin", text: "Berlin" },
  { value: "lisbon", text: "Lisbon" },
  { value: "london", text: "London" }
]

export const plans = [
  { value: "personal", label: "Personal" },
  { value: "team", label: "Team" },
  { value: "enterprise", label: "Enterprise", disabled: true }
]

export const roles = [
  { value: "viewer", text: "Viewer" },
  { value: "editor", text: "Editor" },
  { value: "owner", text: "Owner", disabled: true }
]

export const topics = [
  { value: "design", text: "Design" },
  { value: "engineering", text: "Engineering" },
  { value: "research", text: "Research" }
]

type ExampleValue = ExampleValues[ExampleFieldName] | undefined

export const exampleDay = new Date(2026, 0, 15)

const dayFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long" })

export const formatDay = (date?: Date) => (date ? dayFormat.format(date) : "")

/** The controls' own props, so each example shows the same thing. */
export const controlProps = {
  combobox: { options: cities, placeholder: "Search cities" },
  datePicker: { placeholder: "Choose a date", initialPickerDate: exampleDay, formatDate: formatDay },
  dropdown: { options: roles, placeholder: "Select a role", clearable: true },
  radioGroup: { options: plans },
  tagPicker: { options: topics, placeholder: "Search topics" },
  timePicker: { placeholder: "Choose a time", dateAnchor: exampleDay, startHour: 8, endHour: 18, hourCycle: "h23" }
} as const

/** A message from the app rather than the form, as `Field` takes it. */
export type AppMessage = Pick<FieldProps, "validationMessage" | "validationState">

/** What `Field` shows below its control: the form's error, or else the app's own message. */
export function getMessageProps(error: string | undefined, appMessage: AppMessage | undefined): AppMessage {
  return error ? { validationMessage: error, validationState: "error" } : { ...appMessage }
}

/** What every example field takes, whichever form library it's in. */
export type ExampleFieldProps<TForm, TName extends ExampleFieldName> = {
  name: TName
  form: TForm
  isRequired: boolean
  disabled?: boolean
  hint?: string
  appMessage?: AppMessage
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" })

/** A saved value as text, keeping null and undefined apart from an empty string. */
export function describeValue(value: ExampleValue): string {
  if (value instanceof Date) {
    return dateFormat.format(value)
  }

  return value === undefined ? "undefined" : JSON.stringify(value)
}
