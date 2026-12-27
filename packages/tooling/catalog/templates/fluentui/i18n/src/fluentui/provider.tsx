import { FluentProvider, webLightTheme } from "@fluentui/react-components"
import type { CSSProperties, ReactNode } from "react"
import { useLocaleAttributes } from "../i18n/provider"

// Fluent paints the background only behind the page's content, so a short page has to fill the window. This can't be a
// class: Fluent puts the provider's classes on its popups too.
const fillWindow: CSSProperties = { minHeight: "100dvh" }

export interface FluentAppProviderProps {
  children: ReactNode
}

/** Gives every page Fluent's theme, in the active locale's direction. To use your own theme, change `theme`. */
export function FluentAppProvider({ children }: FluentAppProviderProps) {
  const { dir } = useLocaleAttributes()
  return (
    <FluentProvider theme={webLightTheme} dir={dir} style={fillWindow}>
      {children}
    </FluentProvider>
  )
}
