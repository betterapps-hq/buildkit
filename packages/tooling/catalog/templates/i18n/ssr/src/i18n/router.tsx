import type { I18n, Messages } from "@lingui/core"
import type { AnyRouter } from "@tanstack/react-router"
import { getGlobalStartContext } from "@tanstack/react-start"
import type { ReactNode } from "react"
import { createI18n } from "./instance"
import { sourceLocale } from "./locales"
import { isLocale } from "./match"
import { followLocale } from "./navigation"
import { LocaleProvider } from "./provider"

/** What the locale middleware adds to a request's context. */
interface LocaleContext {
  i18n?: I18n
}

/** The instance the locale middleware created for this request. Only the server has one. */
function requestI18n(): I18n | undefined {
  try {
    // SAFETY: only the locale middleware sets `i18n`, to the instance it made for the request.
    const context = getGlobalStartContext() as LocaleContext | undefined

    return context?.i18n
  } catch {
    // Outside a request there's no middleware context.
    return undefined
  }
}

/** The router's state, with the locale and messages `withI18n` sent from the server. */
interface DehydratedRouter {
  i18n?: { locale: string; messages: Messages }
}

interface LocaleWrapProps {
  children: ReactNode
}

/**
 * Gives the router the request's Lingui instance. The server renders with it and sends its locale and messages with
 * the router's state, and the browser activates the same locale before it hydrates. Modelled on Lingui's TanStack
 * Start example.
 */
export function withI18n(router: AnyRouter) {
  const i18n = requestI18n() ?? createI18n(sourceLocale, {})
  const { Wrap: Inner, dehydrate, hydrate } = router.options
  router.options.Wrap = function LocaleWrap({ children }: LocaleWrapProps) {
    return <LocaleProvider i18n={i18n}>{Inner ? <Inner>{children}</Inner> : children}</LocaleProvider>
  }

  if (router.isServer) {
    router.options.dehydrate = async () => ({
      ...(await dehydrate?.()),
      i18n: { locale: i18n.locale, messages: i18n.messages }
    })
  } else {
    router.options.hydrate = async (dehydrated: DehydratedRouter) => {
      await hydrate?.(dehydrated)
      const sent = dehydrated.i18n

      if (sent && isLocale(sent.locale)) {
        i18n.loadAndActivate(sent)
      }
    }

    followLocale(router, i18n)
  }
}
