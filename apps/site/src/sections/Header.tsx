import { Menu, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Link } from "../components/Link"
import { Logo } from "../components/Logo"
import { links } from "../links"
import "./header.css"

const navigation = [
  { label: "App packages", href: "#app-packages" },
  { label: "Dev tools", href: "#dev-tools" },
  { label: "Docs", href: links.docs },
  { label: "Storybook", href: links.storybook }
]

export function Header() {
  const [isOpen, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const desktop = matchMedia("(min-width: 960px)")
    const close = () => setOpen(false)
    desktop.addEventListener("change", close)

    return () => desktop.removeEventListener("change", close)
  }, [])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
        trigger.current?.focus()
      }
    }

    window.addEventListener("keydown", onKey)

    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen])

  return (
    <header
      id="top"
      className="site-header"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false)
        }
      }}
    >
      {isOpen && <div className="scrim" aria-hidden="true" onPointerDown={() => setOpen(false)} />}
      <div className="container nav">
        <a href="#top" aria-label="Buildkit home" onClick={() => setOpen(false)}>
          <Logo />
        </a>
        <button
          className="menu-trigger"
          ref={trigger}
          type="button"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="navigation"
          onClick={() => setOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
        <nav aria-label="Main" id="navigation" className="nav-links" data-open={isOpen}>
          {navigation.map(({ label, href }) => (
            <Link key={label} href={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <Link className="nav-menu-only" href={links.github} onClick={() => setOpen(false)}>
            GitHub
          </Link>
        </nav>
        <div className="nav-actions">
          <Link className="nav-github" href={links.github}>
            GitHub
          </Link>
          <Link className="btn btn-dark" href={links.docs}>
            Get started
          </Link>
        </div>
      </div>
    </header>
  )
}
