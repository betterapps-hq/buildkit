import { CalendarIcon } from "lucide-react"
import { alignments, cities, countries, dateFormat, plans, roles, topics } from "./exampleFields.js"

/** What each control needs besides its field, for the controls that need anything. */
export const controlProps = {
  inputOtp: { maxLength: 4 },
  nativeSelect: { items: countries, placeholder: "None" },
  select: { items: [{ value: null, label: "None" }, ...roles] },
  combobox: { items: cities, placeholder: "Search cities" },
  comboboxChips: { items: topics, placeholder: "Search topics", multiple: true },
  datePicker: {
    formatDate: dateFormat.format,
    icon: <CalendarIcon />,
    calendarProps: { defaultMonth: new Date(2026, 0, 1) }
  },
  radioGroup: { items: plans },
  toggleGroup: { items: alignments, variant: "outline" },
  slider: { max: 100 }
} as const
