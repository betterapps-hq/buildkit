import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@buildkitgg/shadcn/input-otp"
import { Fragment, type ComponentProps, type FocusEvent } from "react"

export type ControlledInputOTPProps = Omit<
  ComponentProps<typeof InputOTP>,
  "children" | "defaultValue" | "maxLength" | "onChange" | "render" | "value"
> & {
  value: string | null | undefined
  onChange: (value: string) => void
  /** How many characters the code has. */
  maxLength: number
  /** Splits the slots into groups of this many, with a separator between them. */
  groupSize?: number
}

/** Moves focus on to the input, which covers the slots. */
function focusInput(event: FocusEvent<HTMLElement>) {
  event.currentTarget.closest("[data-input-otp-container]")?.querySelector("input")?.focus()
}

const getNumbers = (count: number) => Array.from({ length: count }, (_, index) => index)

/** shadcn's `InputOTP` with its slots, which turn red along with the field. */
export function ControlledInputOTP({
  value,
  onChange,
  maxLength,
  groupSize = maxLength,
  ...props
}: ControlledInputOTPProps) {
  const slots = getNumbers(maxLength)

  return (
    <InputOTP {...props} maxLength={maxLength} value={value ?? ""} onChange={onChange}>
      {getNumbers(Math.ceil(maxLength / groupSize)).map((group) => (
        <Fragment key={group}>
          {group > 0 && <InputOTPSeparator />}
          <InputOTPGroup>
            {slots.slice(group * groupSize, (group + 1) * groupSize).map((index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={props["aria-invalid"]}
                // The slots come before the input, so a form looking for its first invalid control finds one of them.
                tabIndex={-1}
                onFocus={focusInput}
              />
            ))}
          </InputOTPGroup>
        </Fragment>
      ))}
    </InputOTP>
  )
}
