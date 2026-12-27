import type { FieldProps } from "@fluentui/react-components"

/** One value for each control, so a form can hold all of them. */
export type ExampleValues = {
  combobox: string | null
  datePicker: Date | null
  radioGroup: string | null
  rating: number | null
  timePicker: Date | null
}

export type ExampleFieldName = keyof ExampleValues

export const exampleFieldNames: readonly ExampleFieldName[] = [
  "combobox",
  "datePicker",
  "radioGroup",
  "rating",
  "timePicker"
]

/** What a form can hold before anyone fills it in. */
export type StartingValues = Partial<ExampleValues>

export const filledValues: ExampleValues = {
  combobox: "london",
  datePicker: new Date(2026, 0, 15),
  radioGroup: "team",
  rating: 3,
  timePicker: new Date(2026, 0, 15, 9, 0)
}

export const fieldLabels = {
  combobox: "City",
  datePicker: "Start date",
  radioGroup: "Plan",
  rating: "Rating",
  timePicker: "Start time"
} satisfies { [TName in ExampleFieldName]: string }

export const requiredMessages = {
  combobox: "Choose a city",
  datePicker: "Choose a start date",
  radioGroup: "Choose a plan",
  rating: "Choose a rating",
  timePicker: "Choose a start time"
} satisfies { [TName in ExampleFieldName]: string }

export const fieldHints = {
  combobox: "Where you work most days",
  datePicker: "Your first day in the office",
  radioGroup: "You can change plans later",
  rating: "Out of 5 stars",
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

type ExampleValue = ExampleValues[ExampleFieldName] | undefined

export const exampleDay = new Date(2026, 0, 15)

const dayFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long" })

export const formatDay = (date?: Date) => (date ? dayFormat.format(date) : "")

/** A message from the app rather than the form, as `Field` takes it. */
export type AppMessage = Pick<FieldProps, "validationMessage" | "validationState">

/** What `Field` shows below its control: the form's error, or else the app's own message. */
export function getMessageProps(error: string | undefined, appMessage: AppMessage | undefined): AppMessage {
  return error ? { validationMessage: error, validationState: "error" } : { ...appMessage }
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" })

/** A saved value as text, keeping null and undefined apart from an empty string. */
export function describeValue(value: ExampleValue): string {
  if (value instanceof Date) {
    return dateFormat.format(value)
  }

  return value === undefined ? "undefined" : JSON.stringify(value)
}
