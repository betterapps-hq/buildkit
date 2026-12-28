import { Globe } from "lucide-react"
import { CodeText } from "../../components/Code/CodeText"
import type { Token } from "../../components/Code/tokenize"
import { ToolSlab } from "./ToolSlab"
import "./dev-domains.css"

const assets = import.meta.env.BASE_URL

const servers = [
  { name: "App", suffix: "" },
  { name: "Storybook", suffix: "-stories" },
  { name: "End-to-end tests", suffix: "-app-e2e" }
]

const checkouts = [
  { name: "Main checkout", label: "" },
  { name: "fix-login", label: "-fix-login" },
  { name: "new-search", label: "-new-search" }
]

const url: Token[] = [{ text: "https://my-app.localhost", kind: "string" }]

const fixes = [
  {
    title: "Sign-in callbacks that stay put",
    text: "List your callback paths, and it prints the full URL to register for each worktree.",
    sample: 'auth: ["/api/auth/callback/github"]'
  },
  {
    title: "Webhooks on your machine",
    text: "A tunnel passes along requests to the paths you list. The rest of the app stays private.",
    sample: 'paths: ["/api/webhooks/github"]'
  },
  {
    title: "A separate server for tests",
    text: "Playwright starts its own copy of the app and gets the address from one helper.",
    sample: 'await playwrightServer("app-e2e")'
  },
  {
    title: "HTTPS before you ship",
    text: "Secure cookies and your content security policy run on a real HTTPS address, as they will in production.",
    sample: url
  }
]

export function DevDomains() {
  return (
    <ToolSlab
      packageName="dev-domains"
      name="Dev domains"
      Icon={Globe}
      purpose="Gives your app a fixed HTTPS address in each Git worktree, so you and your coding agents can run several copies at once without fighting over ports. It works without a config file, on Windows, macOS, and Linux."
    >
      <div className="worktrees-art">
        <img
          src={`${assets}worktrees.webp`}
          srcSet={`${assets}worktrees-1312.webp 1312w, ${assets}worktrees.webp 2400w`}
          sizes="(max-width: 640px) 1040px, min(1312px, 100vw)"
          width="2400"
          height="1000"
          loading="lazy"
          alt="Three browsers run the same app from three worktrees, each at its own address: my-app.localhost, my-app-fix-login.localhost, and my-app-new-search.localhost."
        />
      </div>
      <div className="addresses">
        <table>
          <thead>
            <tr>
              <th scope="col">Worktree</th>
              {servers.map(({ name }) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {checkouts.map(({ name, label }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {servers.map((server) => (
                  <td key={server.name}>
                    my-app{label && <strong>{label}</strong>}
                    {server.suffix}.localhost
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="fixes">
        {fixes.map(({ title, text, sample }) => (
          <li key={title}>
            <h4>{title}</h4>
            <p>{text}</p>
            <code>
              <CodeText text={sample} />
            </code>
          </li>
        ))}
      </ul>
    </ToolSlab>
  )
}
