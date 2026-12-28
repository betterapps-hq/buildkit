import { describe, expect, it } from "vite-plus/test"
import { titleInSentence } from "./titles.js"

describe("titleInSentence", () => {
  it.each([
    ["Database", "database"],
    ["Sign-in method", "sign-in method"],
    ["UI library", "UI library"],
    ["TanStack Form fields", "TanStack form fields"]
  ])("writes %s as %s", (title, sentence) => {
    expect(titleInSentence(title)).toBe(sentence)
  })
})
