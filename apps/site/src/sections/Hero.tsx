import { ArrowDown, Scale } from "lucide-react"
import { Link } from "../components/Link"
import { StackDiagram } from "./StackDiagram"
import "./hero.css"

export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title">
      <div className="container hero">
        <div className="promise">
          <h1 id="hero-title">
            Keep the logic. <span>Swap the UI.</span>
          </h1>
          <p>
            Buildkit handles modals, alerts, and themes in plain TypeScript. Add React bindings and use shadcn,
            Fluent&nbsp;UI, or your&nbsp;own&nbsp;components.
          </p>
          <div className="actions">
            <Link className="btn" href="#examples">
              See how it works <ArrowDown />
            </Link>
            <Link className="btn btn-light" href="#packages">
              Browse packages
            </Link>
          </div>
          <span className="license">
            <Scale size={17} />
            Open source under the MIT license
          </span>
        </div>
        <StackDiagram />
      </div>
    </section>
  )
}
