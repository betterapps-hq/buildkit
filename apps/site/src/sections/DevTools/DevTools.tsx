import { Component, Globe, LayoutTemplate } from "lucide-react"
import { AntiSlop } from "./AntiSlop"
import { ApiMocker } from "./ApiMocker"
import { DevDomains } from "./DevDomains"
import { Scaffolder } from "./Scaffolder"
import { ShadcnSync } from "./ShadcnSync"
import "./dev-tools.css"

const jobs = [
  { job: "To start a project", tool: "Scaffolder", href: "#scaffolder", Icon: LayoutTemplate },
  { job: "To run it on your machine", tool: "Dev domains", href: "#dev-domains", Icon: Globe },
  { job: "To add shadcn components", tool: "shadcn sync", href: "#shadcn-sync", Icon: Component }
]

export function DevTools() {
  return (
    <section id="dev-tools" className="dev-tools" aria-labelledby="dev-tools-title">
      <div className="container">
        <h2 id="dev-tools-title">Three dev tools, each for one job</h2>
        <p className="lead">
          They work on their own, so you can use one without the others. Run them from the terminal yourself, or let a
          coding agent run them.
        </p>
        <ul className="jobs">
          {jobs.map(({ job, tool, href, Icon }) => (
            <li key={tool}>
              <a href={href}>
                <span className="job-icon">
                  <Icon />
                </span>
                <span>
                  {job} <strong>{tool}</strong>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="slabs">
        <Scaffolder />
        <DevDomains />
        <ShadcnSync />
      </div>
      <div className="container small-tools-intro">
        <h3>Packages for testing and linting</h3>
        <p>Two smaller packages, separate from the three tools above.</p>
      </div>
      <div className="slabs small-tools">
        <ApiMocker />
        <AntiSlop />
      </div>
    </section>
  )
}
