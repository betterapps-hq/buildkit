import { Suspense } from "react"
import { AppPackages } from "./sections/AppPackages/AppPackages"
import { DevTools } from "./sections/DevTools/DevTools"
import { Footer } from "./sections/Footer"
import { Header } from "./sections/Header"
import { Hero } from "./sections/Hero"
import { PackageLayers } from "./sections/PackageLayers"
import { Start } from "./sections/Start"

/** Each boundary hydrates on its own, so a long page doesn't hold up the first scroll or tap. */
export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Suspense>
          <AppPackages />
        </Suspense>
        <Suspense>
          <PackageLayers />
        </Suspense>
        <Suspense>
          <DevTools />
        </Suspense>
        <Suspense>
          <Start />
        </Suspense>
      </main>
      <Suspense>
        <Footer />
      </Suspense>
    </>
  )
}
