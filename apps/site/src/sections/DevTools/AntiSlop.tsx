import { CodeText } from "../../components/Code/CodeText"
import { SmallTool } from "./SmallTool"
import "./anti-slop.css"

/** `code` is before, inside and after the part the rule underlines. */
const findings = [
  {
    rule: "no-chained-type-assertions",
    code: ["const user = ", "response as unknown as User", ""],
    reason: "The type is a guess, not something the code checked"
  },
  {
    rule: "no-array-filter-map",
    code: ["const names = ", "users.filter(isActive).map(toName)", ""],
    reason: "The code goes through the same list twice"
  },
  {
    rule: "no-unknown-parameters",
    code: ["function save(input: ", "unknown", ") {"],
    reason: "The input could be anything"
  }
]

export function AntiSlop() {
  return (
    <SmallTool
      packageName="oxlint-plugin-anti-slop"
      name="Anti-slop"
      purpose="Oxlint rules that catch TypeScript you can’t trust, whether a person or a coding agent wrote it. Based on anti-slop by Dillon Mulroy."
    >
      <ul className="findings">
        {findings.map(({ rule, code: [before, flagged, after], reason }) => (
          <li key={rule}>
            <code>
              <span className={before.startsWith("const") ? "finding-assignment" : undefined}>
                <CodeText text={before} />
              </span>
              <span className="finding-flagged">
                <CodeText text={flagged} />
              </span>
              <CodeText text={after} />
            </code>
            <h5>{rule}</h5>
            <p>{reason}</p>
          </li>
        ))}
      </ul>
    </SmallTool>
  )
}
