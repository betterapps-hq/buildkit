import { ModalRenderer } from "@buildkitgg/shadcn-modals-manager"
import { ScriptOnce } from "@tanstack/react-router"
import { useEffect, type ReactNode } from "react"
import { modals } from "./modals"
import { theme, themeScript } from "./theme"

export interface UiProviderProps {
  children: ReactNode
}

/** Applies the theme to every page and shows the dialogs `modals` opens. */
export function UiProvider({ children }: UiProviderProps) {
  useEffect(() => theme.start(), [])

  return (
    <>
      <ScriptOnce>{themeScript}</ScriptOnce>
      {children}
      <ModalRenderer manager={modals} />
    </>
  )
}
