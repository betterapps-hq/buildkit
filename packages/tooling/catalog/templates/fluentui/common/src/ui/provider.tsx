import { ModalRenderer } from "@buildkitgg/fluentui-modals-manager"
import { FluentThemeProvider } from "@buildkitgg/fluentui-theme"
import { ScriptOnce } from "@tanstack/react-router"
import type { CSSProperties, ReactNode } from "react"
import { modals } from "./modals"
import { theme, themeScript } from "./theme"

// Fluent paints the background only behind the page's content, so a short page has to fill the window. This can't be a
// class: Fluent puts the provider's classes on its popups too.
const fillWindow: CSSProperties = { minHeight: "100dvh" }

export interface UiProviderProps {
  children: ReactNode
}

/** Gives every page Fluent's theme, and shows the dialogs `modals` opens. To change the theme, edit `theme.ts`. */
export function UiProvider({ children }: UiProviderProps) {
  return (
    <>
      <ScriptOnce>{themeScript}</ScriptOnce>
      <FluentThemeProvider store={theme} style={fillWindow} data-page-theme="">
        {children}
        <ModalRenderer manager={modals} />
      </FluentThemeProvider>
    </>
  )
}
