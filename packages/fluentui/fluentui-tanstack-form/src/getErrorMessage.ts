/** What a validator can return: text, or an object with a message, as from a schema. */
export type FieldError = string | { message?: string } | null | undefined

/** The first error's text, if any of them has some. */
export function getErrorMessage(errors: readonly FieldError[]): string | undefined {
  return errors.map((error) => (error instanceof Object ? error.message : error)).find(Boolean) ?? undefined
}
