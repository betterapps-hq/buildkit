import type { AnyFieldApi } from "@tanstack/react-form"
import type { AnyTanstackFormOptions } from "./types.js"

type Validators = NonNullable<AnyTanstackFormOptions["validators"]>

type ValidatorProps = { value: AnyFieldApi["state"]["value"]; fieldApi: AnyFieldApi }

function isEmpty(value: ValidatorProps["value"]): boolean {
  return (
    value === undefined || value === null || value === "" || value === false || (Array.isArray(value) && !value.length)
  )
}

function validate(validator: Validators["onBlur"], props: ValidatorProps) {
  if (!validator) {
    return undefined
  }

  return "~standard" in validator ? props.fieldApi.parseValueWithSchema(validator) : validator(props)
}

/** Adds a check for an empty value when focus leaves the field or the form is submitted, before the app's own. */
export function withRequired(validators: Validators | undefined, message: string | undefined): Validators | undefined {
  if (!message) {
    return validators
  }

  return {
    ...validators,
    onBlur: (props) => (isEmpty(props.value) ? message : validate(validators?.onBlur, props))
  }
}
