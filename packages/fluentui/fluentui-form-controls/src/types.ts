/** How a form passes a value to a control. React Hook Form's `field` and TanStack Form's `handleChange` both fit. */
export type ControlledValue<TValue> = {
  /** Null or undefined while nothing is chosen. */
  value: TValue | null | undefined
  /** Takes the value itself, never a DOM event. */
  onChange: (value: TValue | null) => void
}
