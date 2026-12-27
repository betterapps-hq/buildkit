import type { FieldErrors } from "react-hook-form"

/** The message of an error about the whole form: from `setError("root")`, or from a schema's check with no path. */
export function getFormErrorMessage(errors: FieldErrors): string | undefined {
  const { root, "": schemaError } = errors

  // `setError("root.server")` puts its error inside `root`.
  return [root, ...Object.values(root ?? {}), schemaError]
    .map((error) => (error instanceof Object ? error.message?.toString() : undefined))
    .find(Boolean)
}
