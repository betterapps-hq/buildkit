/** These stories run as browser tests, so an accessibility problem fails them. */
export const accessibilityCheck = {
  test: "error",
  // Fluent puts these around a list of tags to catch keyboard focus and pass it on, so nobody lands on one.
  context: { exclude: ["[data-tabster-dummy]"] }
}
