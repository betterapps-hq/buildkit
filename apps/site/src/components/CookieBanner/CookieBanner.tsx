import { Cookie } from "lucide-react"
import { useEffect, useRef, useSyncExternalStore } from "react"
import { answerCookies, cookieChoice, startAnalytics, subscribeToCookieChoice } from "../../analytics"
import { links } from "../../links"
import "./cookie-banner.css"

type CookieBannerProps = { reopened: boolean; onClose: () => void }

/** Asks before Google Analytics sets cookies. "Cookie settings" in the footer opens it again to change the answer. */
export function CookieBanner({ reopened, onClose }: CookieBannerProps) {
  const choice = useSyncExternalStore(subscribeToCookieChoice, cookieChoice, () => "off" as const)
  const banner = useRef<HTMLElement>(null)

  useEffect(() => {
    if (choice === "accepted") {
      startAnalytics()
    }
  }, [choice])

  useEffect(() => {
    if (reopened) {
      banner.current?.focus()
    }
  }, [reopened])

  if (choice !== "ask" && !reopened) {
    return null
  }

  function answer(next: "accepted" | "declined") {
    answerCookies(next)
    onClose()
  }

  return (
    <section ref={banner} className="cookie-banner" aria-labelledby="cookie-title" tabIndex={-1}>
      <span className="cookie-icon" aria-hidden="true">
        <Cookie />
      </span>
      <div>
        <h2 id="cookie-title">Can we use analytics cookies?</h2>
        <p>They show us which pages people visit. We don’t use them for ads.</p>
      </div>
      <div className="cookie-answers">
        <a href={links.privacy}>Privacy policy</a>
        <button className="btn" type="button" onClick={() => answer("declined")}>
          Decline
        </button>
        <button className="btn" type="button" onClick={() => answer("accepted")}>
          Accept
        </button>
      </div>
    </section>
  )
}
