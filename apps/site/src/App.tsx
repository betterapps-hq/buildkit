import { ClosingCta } from "./sections/ClosingCta"
import { Examples } from "./sections/Examples"
import { Footer } from "./sections/Footer"
import { Header } from "./sections/Header"
import { Hero } from "./sections/Hero"
import { Packages } from "./sections/Packages"
import { Tooling } from "./sections/Tooling"

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Examples />
        <Packages />
        <Tooling />
        <ClosingCta />
      </main>
      <Footer />
    </>
  )
}
