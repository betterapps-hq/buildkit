import { AppPackages } from "./sections/AppPackages/AppPackages"
import { DevTools } from "./sections/DevTools/DevTools"
import { Footer } from "./sections/Footer"
import { Header } from "./sections/Header"
import { Hero } from "./sections/Hero"
import { PackageLayers } from "./sections/PackageLayers"
import { Start } from "./sections/Start"

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <AppPackages />
        <PackageLayers />
        <DevTools />
        <Start />
      </main>
      <Footer />
    </>
  )
}
