import { FluentProvider, webLightTheme } from "@fluentui/react-components"
import type { CSSProperties, ReactNode } from "react"

// Fluent paints the background only behind the page's content, so a short page has to fill the window. This can't be a
// class: Fluent puts the provider's classes on its popups too.
const fillWindow: CSSProperties = { minHeight: "100dvh" }

export interface FluentAppProviderProps {
  children: ReactNode
}

/** Gives every page Fluent's theme. To use your own, change `theme`. */
export function FluentAppProvider({ children }: FluentAppProviderProps) {
  return (
    <FluentProvider theme={webLightTheme} style={fillWindow}>
      {children}
    </FluentProvider>
  )
}
