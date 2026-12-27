import { createDOMRenderer, RendererProvider, type GriffelRenderer } from "@fluentui/react-components"
import { getGlobalStartContext } from "@tanstack/react-start"
import { useState, type ReactNode } from "react"

function isRenderer(value: unknown): value is GriffelRenderer {
  return typeof value === "object" && value !== null && "insertCSSRules" in value
}

/** The renderer the styles middleware made for this request. Only the server has one. */
function requestRenderer(): GriffelRenderer | undefined {
  try {
    const context: unknown = getGlobalStartContext()
    if (typeof context === "object" && context !== null && "fluentRenderer" in context) {
      return isRenderer(context.fluentRenderer) ? context.fluentRenderer : undefined
    }
  } catch {
    // Outside a request there's no middleware context.
  }
  return undefined
}

export interface FluentRendererProviderProps {
  children: ReactNode
}

/** Collects the styles of the components on the page. The browser's renderer starts from those the server sent. */
export function FluentRendererProvider({ children }: FluentRendererProviderProps) {
  const [renderer] = useState(() => requestRenderer() ?? createDOMRenderer())
  return <RendererProvider renderer={renderer}>{children}</RendererProvider>
}
