import {
  ArrowUpRight,
  Bell,
  Minus,
  PanelsTopLeft,
  Plus,
  Route,
  SlidersHorizontal,
  SunMoon,
  ToggleRight,
  type LucideIcon
} from "lucide-react"
import { lazy, Suspense, useState } from "react"
import { Link } from "../components/Link"
import { Picker } from "../components/Picker"
import type { ExampleId } from "../frame/bridge"
import { links, packageGuide } from "../links"
import "./packages.css"

const ExampleDialog = lazy(() => import("./examples/ExampleDialog"))

type Feature = {
  name: string
  Icon: LucideIcon
  summary: string
  core: string
  react: string
  adapter?: string
  example?: ExampleId
}

const features: Feature[] = [
  {
    name: "Modals",
    Icon: PanelsTopLeft,
    summary: "Await a typed result from a dialog.",
    core: "modal-core",
    react: "react-modals",
    adapter: "modals-manager",
    example: "modals"
  },
  {
    name: "Alerts",
    Icon: Bell,
    summary: "Queue alerts by region.",
    core: "alert-core",
    react: "react-alerts",
    adapter: "alerts-manager",
    example: "alerts"
  },
  {
    name: "Themes",
    Icon: SunMoon,
    summary: "Follow the system or choose a theme.",
    core: "theme-core",
    react: "react-theme",
    adapter: "theme"
  },
  {
    name: "Routing",
    Icon: Route,
    summary: "Keep tabs and panels in the URL.",
    core: "router-core",
    react: "react-routing",
    example: "routing"
  },
  {
    name: "Preferences",
    Icon: SlidersHorizontal,
    summary: "Save settings between sessions.",
    core: "preferences-core",
    react: "react-preferences",
    example: "preferences"
  },
  {
    name: "Configuration",
    Icon: ToggleRight,
    summary: "Set typed defaults and overrides.",
    core: "configuration-core",
    react: "react-configuration",
    example: "configuration"
  }
]

function PackageLink({ name }: { name: string }) {
  return <Link href={packageGuide(name)}>{name}</Link>
}

function PackageRow({ feature, onTry }: { feature: Feature; onTry: (id: ExampleId) => void }) {
  const { name, Icon, summary, core, react, adapter, example } = feature
  const [open, setOpen] = useState(example === "modals")
  const [selected, setSelected] = useState(adapter ? `shadcn-${adapter}` : "")
  const routing = example === "routing"
  const guide = routing ? links.routing : packageGuide(selected || react)

  const intro = (
    <>
      <Icon />
      <span>
        <strong>{name}</strong>
        <small>{summary}</small>
      </span>
    </>
  )

  return (
    <li className="package-row">
      <button
        className="feature expand"
        type="button"
        aria-expanded={open}
        aria-controls={core}
        onClick={() => setOpen(!open)}
      >
        {intro}
        {open ? <Minus /> : <Plus />}
      </button>
      {example && example !== "modals" ? (
        <button
          className="feature desktop"
          type="button"
          aria-label={`Try the ${name} example`}
          onClick={() => onTry(example)}
        >
          {intro}
        </button>
      ) : (
        <Link className="feature desktop" href={example === "modals" ? "#examples" : guide}>
          {intro}
        </Link>
      )}
      <div className="packages" data-open={open} id={core}>
        <div>
          <span>Core</span>
          <PackageLink name={core} />
        </div>
        <div>
          <span>React</span>
          <PackageLink name={react} />
        </div>
        <div>
          {adapter && (
            <>
              <Link className="adapter-link" href={guide} aria-label={`Open the ${selected} guide`}>
                UI <ArrowUpRight />
              </Link>
              <Picker
                label={`${name} adapter`}
                value={selected}
                options={[`shadcn-${adapter}`, `fluentui-${adapter}`]}
                onChange={setSelected}
              />
            </>
          )}
          {routing && (
            <>
              <span>Router</span>
              <PackageLink name="react-router" />
              <small>or</small>
              <PackageLink name="tanstack-router" />
            </>
          )}
          {!adapter && !routing && <small>Works without an adapter</small>}
          <Link href={guide} className="guide" aria-label={`Open the ${routing ? name : selected || react} guide`}>
            <ArrowUpRight />
          </Link>
        </div>
        {example && example !== "modals" && (
          <button type="button" className="try" onClick={() => onTry(example)}>
            Try the {name} example
          </button>
        )}
      </div>
    </li>
  )
}

export function Packages() {
  const [example, setExample] = useState<ExampleId>()

  return (
    <section id="packages" className="container directory" aria-labelledby="directory-title">
      <div>
        <h2 id="directory-title">Build your stack.</h2>
        <p>Start with a TypeScript core. Add the bindings and adapters your app needs.</p>
      </div>
      <Link href={links.packages} className="text-link">
        Browse all packages <ArrowUpRight />
      </Link>
      <div className="matrix">
        <div className="columns">
          <span>Feature</span>
          <span>TypeScript core</span>
          <span>React bindings</span>
          <span>UI and router adapters</span>
        </div>
        <ul>
          {features.map((feature) => (
            <PackageRow key={feature.core} feature={feature} onTry={setExample} />
          ))}
        </ul>
      </div>
      {example && (
        <Suspense fallback={<output>Loading example…</output>}>
          <ExampleDialog id={example} onClose={() => setExample(undefined)} />
        </Suspense>
      )}
    </section>
  )
}
