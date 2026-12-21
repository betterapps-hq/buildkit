import { ArrowUpRight, Blocks, Globe, Palette } from "lucide-react"
import { useState, type KeyboardEvent } from "react"
import { Link } from "../components/Link"
import { packageGuide } from "../links"
import { DevDomains } from "./tooling/DevDomains"
import { Scaffolder } from "./tooling/Scaffolder"
import { ShadcnKit } from "./tooling/ShadcnKit"
import "./tooling.css"

const tools = [
  {
    label: "Dev domains",
    Icon: Globe,
    title: (
      <>
        A local URL for
        <br /> every worktree.
      </>
    ),
    text: "Run multiple copies of your app at once. Dev domains gives each worktree a stable HTTPS address and handles the ports for you.",
    guide: "Read the dev domains guide",
    id: "dev-domains"
  },
  {
    label: "Scaffolder",
    Icon: Blocks,
    title: (
      <>
        Share your
        <br /> project setup.
      </>
    ),
    text: "Create a template with the packages your team uses. Try Buildkit’s wizard to choose a rendering mode and add localization.",
    guide: "Read the scaffolder guide",
    id: "scaffolder"
  },
  {
    label: "shadcn kit",
    Icon: Palette,
    title: (
      <>
        Install shadcn
        <br /> as a package.
      </>
    ),
    text: "Choose a style, then run the command in your app. The installer asks about primitives, colors, and icons and builds your shadcn package.",
    guide: "Explore the shadcn kit",
    id: "shadcn-sync"
  }
]

export function Tooling() {
  const [selected, setSelected] = useState(0)
  const [style, setStyle] = useState("Vega")

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const targets = new Map([
      ["ArrowLeft", (selected + tools.length - 1) % tools.length],
      ["ArrowRight", (selected + 1) % tools.length],
      ["Home", 0],
      ["End", tools.length - 1]
    ])

    const next = targets.get(event.key)

    if (next === undefined) {
      return
    }

    event.preventDefault()
    setSelected(next)
    document.getElementById(`tab-${tools[next].id}`)?.focus()
  }

  return (
    <section id="tooling" aria-label="Developer tools">
      <div className="container tool-layout">
        <div className="tool-tabs" role="tablist" aria-label="Developer tools">
          {tools.map(({ label, Icon, id }, index) => (
            <button
              type="button"
              key={id}
              id={`tab-${id}`}
              role="tab"
              aria-selected={index === selected}
              aria-controls={id}
              tabIndex={index === selected ? 0 : -1}
              onKeyDown={onTabKey}
              onClick={() => setSelected(index)}
            >
              <Icon />
              {label}
            </button>
          ))}
        </div>
        {tools.map(({ id, title, text, guide }, index) => (
          <div
            key={id}
            id={id}
            role="tabpanel"
            aria-labelledby={`tab-${id}`}
            hidden={selected !== index}
            className="tool"
          >
            {selected === index && (
              <>
                <div className="tool-info">
                  <h2>{title}</h2>
                  <p>{text}</p>
                  <Link className="text-link" href={packageGuide(id)}>
                    {guide}
                    <ArrowUpRight />
                  </Link>
                </div>
                {id === "dev-domains" && <DevDomains />}
                {id === "scaffolder" && <Scaffolder />}
                {id === "shadcn-sync" && <ShadcnKit style={style} onChange={setStyle} />}
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
