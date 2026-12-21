import { ArrowRight } from "lucide-react"
import { Field } from "../components/Field/Field"
import { GithubIcon } from "../components/GithubIcon"
import { Link } from "../components/Link"
import { links } from "../links"
import "./closing-cta.css"

export function ClosingCta() {
  return (
    <section className="closing" aria-labelledby="start-title">
      <Field kind="contours" />
      <div className="container">
        <h2 id="start-title">
          Start with <span>one package.</span>
        </h2>
        <p>See how to install a package and connect it to your app.</p>
        <div className="actions">
          <Link href={links.docs} className="btn">
            Read the docs <ArrowRight />
          </Link>
          <Link href={links.github} className="btn btn-light">
            <GithubIcon />
            View on GitHub
          </Link>
        </div>
      </div>
    </section>
  )
}
