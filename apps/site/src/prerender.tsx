import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import geist from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url"
import { renderToString } from "react-dom/server"
import { Page } from "./Page"

const file = resolve("dist/index.html")
const html = readFileSync(file, "utf8")

/** Fills one of the template's markers. */
function fill(template: string, marker: string, content: string) {
  if (!template.includes(marker)) {
    throw new Error(`The static page template is missing its ${marker} marker`)
  }

  return template.replace(marker, () => content)
}

// The stylesheet names the font, so without this the browser finds it only after the stylesheet arrives.
const fontPreload = `<link rel="preload" as="font" type="font/woff2" href="${geist}" crossorigin />`

writeFileSync(
  file,
  fill(
    fill(html, "<!--font-preload-->", fontPreload),
    "<!--app-->",
    renderToString(<Page />, { identifierPrefix: "buildkit-" })
  )
)

process.stdout.write("Prerendered the marketing page.\n")
