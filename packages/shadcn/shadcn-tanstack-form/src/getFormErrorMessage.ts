import { getErrorMessage, type FieldError } from "./getErrorMessage.js"

/** A form validator's error, or a schema's issues listed by field. Those about the whole form are under an empty name. */
type FormValidatorError = FieldError | Record<string, FieldError[]>

function isListedByField(error: FormValidatorError): error is Record<string, FieldError[]> {
  return error instanceof Object && Object.values(error).every(Array.isArray)
}

/** The message of the first error about the whole form. The fields show their own. */
export function getFormErrorMessage(errors: readonly FormValidatorError[]): string | undefined {
  return getErrorMessage(errors.flatMap((error) => (isListedByField(error) ? (error[""] ?? []) : [error])))
}
