/** Buildkit's stream in Google Analytics. Every page that counts visits carries it, so it isn't a secret. */
const measurementId = "G-325JLY0777"

/** Google's script sends nothing and sets no cookies while this is true on the page. */
const disabled = `ga-disable-${measurementId}` as const
const storageKey = "analytics-cookies"
const choices = ["accepted", "declined"] as const

type Choice = (typeof choices)[number]

declare global {
  interface Window {
    dataLayer?: unknown[]
    [disabled]?: boolean
  }
}

let answered: Choice | undefined
const listeners = new Set<() => void>()

export function subscribeToCookieChoice(listener: () => void) {
  // The visitor may answer in another tab, or on a later page before they come back to this one.
  function followSavedChoice() {
    answered = undefined

    if (cookieChoice() !== "accepted") {
      stopAnalytics()
    }

    listener()
  }

  function onStorage({ key }: StorageEvent) {
    // The key is null when the whole storage was cleared.
    if (key === storageKey || key === null) {
      followSavedChoice()
    }
  }

  function onPageShow({ persisted }: PageTransitionEvent) {
    if (persisted) {
      followSavedChoice()
    }
  }

  listeners.add(listener)
  window.addEventListener("storage", onStorage)
  window.addEventListener("pageshow", onPageShow)

  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
    window.removeEventListener("pageshow", onPageShow)
  }
}

/** The visitor's answer: "ask" until they give one, and "off" anywhere but the live site, where nothing is counted. */
export function cookieChoice(): Choice | "ask" | "off" {
  if (window.location.origin !== "https://buildkit.gg") {
    return "off"
  }

  if (answered) {
    return answered
  }

  try {
    const saved = localStorage.getItem(storageKey)

    return choices.find((choice) => choice === saved) ?? "ask"
  } catch {
    return "ask"
  }
}

export function answerCookies(choice: Choice) {
  answered = choice

  try {
    localStorage.setItem(storageKey, choice)
  } catch {
    // Without storage the answer lasts until the visitor leaves the page.
  }

  if (choice === "declined") {
    stopAnalytics()
  }

  for (const listener of listeners) {
    listener()
  }
}

/** Loads Google Analytics and counts this page. Calling it again only lifts an earlier decline. */
export function startAnalytics() {
  const loaded = window[disabled] !== undefined
  window[disabled] = false

  if (loaded) {
    return
  }

  const layer = (window.dataLayer ??= [])

  // Google's script only reads commands that arrive as an `arguments` object.
  function gtag(..._command: unknown[]) {
    // oxlint-disable-next-line prefer-rest-params
    layer.push(arguments)
  }

  gtag("set", "allow_google_signals", false)
  gtag("set", "allow_ad_personalization_signals", false)
  gtag("js", new Date())
  gtag("config", measurementId)

  const script = document.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
  document.head.append(script)
}

/** Stops Google Analytics and deletes its cookies, which it sets on the site's domain. */
function stopAnalytics() {
  if (window[disabled] !== undefined) {
    window[disabled] = true
  }

  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim() ?? ""

    if (name === "_ga" || name.startsWith("_ga_")) {
      document.cookie = `${name}=; Max-Age=0; Path=/`
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${window.location.hostname}`
    }
  }
}
