import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import "./styles.css"
import { startTransition } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { Page } from "./Page"

const root = document.getElementById("root")

if (!root) {
  throw new Error("The page root is missing")
}

const page = <Page name={root.dataset.page === "privacy" ? "privacy" : "home"} />

if (root.querySelector("main")) {
  // As a transition, hydration works in short steps, so taps and scrolling get a turn between them.
  startTransition(() => {
    hydrateRoot(root, page, { identifierPrefix: "buildkit-" })
  })
} else {
  createRoot(root, { identifierPrefix: "buildkit-" }).render(page)
}
