import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import geist from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url"
import { renderToString } from "react-dom/server"
import { Page, type PageName } from "./Page"

/** Fills one of the template's markers. */
function fill(template: string, marker: string, content: string) {
  if (!template.includes(marker)) {
    throw new Error(`The static page template is missing its ${marker} marker`)
  }

  return template.replace(marker, () => content)
}

// The stylesheet names the font, so without this the browser finds it only after the stylesheet arrives.
const fontPreload = `<link rel="preload" as="font" type="font/woff2" href="${geist}" crossorigin />`

function prerender(name: PageName, fileName: string) {
  const file = resolve("dist", fileName)
  const template = fill(readFileSync(file, "utf8"), "<!--font-preload-->", fontPreload)

  writeFileSync(
    file,
    fill(template, "<!--app-->", renderToString(<Page name={name} />, { identifierPrefix: "buildkit-" }))
  )
}

prerender("home", "index.html")

prerender("privacy", "privacy.html")

process.stdout.write("Prerendered the marketing page and the privacy policy.\n")
