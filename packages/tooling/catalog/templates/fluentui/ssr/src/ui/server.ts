import { createDOMRenderer, renderToStyleElements } from "@fluentui/react-components"
import { createMiddleware } from "@tanstack/react-start"
import { renderToStaticMarkup } from "react-dom/server"
import { theme } from "./theme"

// The server doesn't know the visitor's theme, so it renders the light one. These rules turn the page dark from the first
// paint when the theme script marks it dark. Once the page's scripts run, the provider sets the same values itself.
const darkVariables = Object.entries(theme.themes.dark).map(([token, value]) => `--${token}:${value}`)
const darkStyles = `<style>html.dark [data-page-theme]{${darkVariables.join(";")}}</style>`

/** Adds markup at the end of a page's `<head>`. By the time React sends the `<head>`, it has rendered the page. */
function appendToHead(markup: () => string): TransformStream<string, string> {
  let head = ""
  let isAppended = false

  return new TransformStream({
    transform(chunk, controller) {
      if (isAppended) {
        controller.enqueue(chunk)

        return
      }

      head += chunk
      const end = head.indexOf("</head>")

      if (end !== -1) {
        isAppended = true
        controller.enqueue(head.slice(0, end) + markup() + head.slice(end))
      }
    },
    flush(controller) {
      if (!isAppended) {
        controller.enqueue(head)
      }
    }
  })
}

/**
 * Puts the styles of the components on a page in its `<head>`, so the page is styled before its scripts load. A server
 * answers many visitors at once, so each request has its own renderer, which FluentRendererProvider reads from the
 * middleware context. Content that streams in later gets any styles of its own when the browser hydrates it.
 */
export const stylesMiddleware = createMiddleware({ type: "request" }).server(async ({ next }) => {
  const fluentRenderer = createDOMRenderer()
  const result = await next({ context: { fluentRenderer } })
  const { response } = result

  if (!response.body || !response.headers.get("content-type")?.startsWith("text/html")) {
    return result
  }

  const body = response.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(appendToHead(() => renderToStaticMarkup(renderToStyleElements(fluentRenderer)) + darkStyles))
    .pipeThrough(new TextEncoderStream())

  return { ...result, response: new Response(body, response) }
})
