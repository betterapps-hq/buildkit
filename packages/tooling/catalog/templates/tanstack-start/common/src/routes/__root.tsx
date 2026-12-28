import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { Providers } from "../app/providers"
import { appName } from "../app/site"
import { htmlAttributes, stylesheets } from "../generated/buildkit/client"
import styles from "../styles.css?url"

interface HtmlAttributes {
  lang: string
  dir?: "ltr" | "rtl"
}

function useDefaultHtmlAttributes(): HtmlAttributes {
  return { lang: "en" }
}

// The localization add-on sets `lang` and `dir` from the active locale.
const useHtmlAttributes: () => HtmlAttributes = htmlAttributes ?? useDefaultHtmlAttributes

// Add-ons' stylesheets come first, so the app's own can override them.
const stylesheetUrls: string[] = [...stylesheets.pre, ...stylesheets.framework, ...stylesheets.post, styles]

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: appName }
    ],
    links: stylesheetUrls.map((href) => ({ rel: "stylesheet", href }))
  }),
  shellComponent: RootDocument
})

interface RootDocumentProps {
  children: ReactNode
}

function RootDocument({ children }: RootDocumentProps) {
  const { lang, dir } = useHtmlAttributes()

  return (
    // A theme's script marks <html> light or dark before React starts, so React expects its attributes to differ.
    <html lang={lang} dir={dir} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <Providers>{children}</Providers>
        <Scripts />
      </body>
    </html>
  )
}
