import { createDOMRenderer, RendererProvider, type GriffelRenderer } from "@fluentui/react-components"
import { getGlobalStartContext } from "@tanstack/react-start"
import { useState, type ReactNode } from "react"

/** What the styles middleware adds to a request's context. */
interface StylesContext {
  fluentRenderer?: GriffelRenderer
}

/** The renderer the styles middleware made for this request. Only the server has one. */
function requestRenderer(): GriffelRenderer | undefined {
  try {
    // SAFETY: only the styles middleware sets `fluentRenderer`, to the renderer it made for the request.
    const context = getGlobalStartContext() as StylesContext | undefined

    return context?.fluentRenderer
  } catch {
    // Outside a request there's no middleware context.
    return undefined
  }
}

export interface FluentRendererProviderProps {
  children: ReactNode
}

/** Collects the styles of the components on the page. The browser's renderer starts from those the server sent. */
export function FluentRendererProvider({ children }: FluentRendererProviderProps) {
  const [renderer] = useState(() => requestRenderer() ?? createDOMRenderer())

  return <RendererProvider renderer={renderer}>{children}</RendererProvider>
}
