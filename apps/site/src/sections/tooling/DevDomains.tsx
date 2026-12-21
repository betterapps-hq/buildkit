import { GitBranch, Lock } from "lucide-react"
import { Field } from "../../components/Field/Field"

const worktrees = ["main", "fix-login", "new-billing"]

export function DevDomains() {
  return (
    <figure className="routes" aria-label="HTTPS addresses for three worktrees of the shop app">
      <Field kind="worktrees" />
      <div className="origin">
        <img src={`${import.meta.env.BASE_URL}inlay.svg`} alt="" width="56" height="56" />
      </div>
      <ul>
        {worktrees.map((branch) => (
          <li key={branch}>
            <span>
              <GitBranch />
              {branch}
            </span>
            <code>
              <Lock />
              shop{branch === "main" ? "" : `-${branch}`}.localhost
            </code>
          </li>
        ))}
      </ul>
    </figure>
  )
}
