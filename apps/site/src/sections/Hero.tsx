import { AppWindow, SquareTerminal } from "lucide-react"
import { Link } from "../components/Link"
import { links } from "../links"
import "./hero.css"

const assets = import.meta.env.BASE_URL

export function Hero() {
  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="container promise">
        <h1 id="hero-title">
          <span>Packages for your app,</span> <span>tools for your team</span>
        </h1>
        <p className="hero-summary">Buildkit is open-source TypeScript in two parts.</p>
        <ul className="hero-parts">
          <li>
            <span className="hero-mark">
              <AppWindow />
            </span>
            <div>
              <h2>App packages</h2>
              <p>The business logic most apps need, so your framework’s components are easier to use.</p>
            </div>
          </li>
          <li>
            <span className="hero-mark hero-mark-night">
              <SquareTerminal />
            </span>
            <div>
              <h2>Dev tools</h2>
              <p>Set up the projects, local URLs, and components your team works with.</p>
            </div>
          </li>
        </ul>
        <div className="hero-actions">
          <Link className="btn" href={links.docs}>
            Read the docs
          </Link>
          <Link className="btn btn-light" href={links.github}>
            View on GitHub
          </Link>
        </div>
      </div>
      <picture>
        <source media="(max-width: 959px)" srcSet={`${assets}hero-narrow.webp`} width="1100" height="1200" />
        <img
          className="hero-art"
          src={`${assets}hero.webp`}
          width="2000"
          height="1667"
          fetchPriority="high"
          alt="A terminal runs two commands that create an app called my-app and give it the address my-app.localhost. A browser standing on the terminal shows the app at that address, with a dialog open for inviting a teammate."
        />
      </picture>
    </section>
  )
}
