import { ArrowLink } from "../components/ArrowLink"
import { CodeText } from "../components/Code/CodeText"
import { CopyButton } from "../components/CopyButton"
import { FlowingLines } from "../components/FlowingLines/FlowingLines"
import "./start.css"

const ways = [
  {
    title: "Add an app package",
    text: "Try theme switching first.",
    command: "pnpm add @buildkitgg/react-theme",
    more: "See all app packages",
    href: "#all-app-packages",
    className: "way"
  },
  {
    title: "Run a dev tool",
    text: "Get a local HTTPS address for the project you have open.",
    command: "npx @buildkitgg/dev-domains run",
    more: "See all dev tools",
    href: "#dev-tools",
    className: "way night"
  }
]

export function Start() {
  return (
    <section className="start" aria-labelledby="start-title">
      <FlowingLines />
      <div className="container">
        <h2 id="start-title">Start with just one</h2>
        <p className="lead">
          You don’t need the whole set. Add one package or tool now, and others when you need them.
        </p>
        <div className="ways">
          {ways.map(({ title, text, command, more, href, className }) => (
            <div key={title} className={className}>
              <h3>{title}</h3>
              <p>{text}</p>
              <div className="way-command">
                <code>
                  <CodeText text={`$ ${command}`} />
                </code>
                <CopyButton className="way-copy" value={command} label={`Copy ${command}`} />
              </div>
              <ArrowLink href={href}>{more}</ArrowLink>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
