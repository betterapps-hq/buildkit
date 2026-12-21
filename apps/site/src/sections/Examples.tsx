import { ArrowRight, ArrowUpRight, FileCode } from "lucide-react"
import { useState } from "react"
import { Code } from "../components/Code"
import { CopyButton } from "../components/CopyButton"
import { Link } from "../components/Link"
import { links, packageGuide } from "../links"
import { ModalPreview, type Library } from "./examples/ModalPreview"
import "./examples.css"

function plateColor(index: number, level: number) {
  if (index === level) {
    return "#245dff"
  }

  return index > level ? "#dfe8ff" : "#c2d3f7"
}

function Layer({ level, name, description }: { level: number; name: string; description: string }) {
  return (
    <li>
      <svg className="plates-icon" viewBox="0 0 48 48" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            transform={`translate(0 ${23 - 12 * i})`}
            d="M6 12 24 3 42 12 24 21Z"
            fill={plateColor(i, level)}
            stroke="white"
          />
        ))}
      </svg>
      <div>
        <Link href={packageGuide(name)}>{name}</Link>
        <p>{description}</p>
      </div>
      <ArrowRight className="chain-arrow" />
    </li>
  )
}

function Source({ library }: { library: Library }) {
  const source = `import { createModalManager } from
  "@buildkitgg/${library}-modals-manager"

const modals = createModalManager()

async function cancel() {
  const discard = await modals.confirm({
    title: "Discard changes?",
    description: "The new name hasn’t been saved.",
    confirmLabel: "Discard",
    cancelLabel: "Keep editing"
  })
  if (discard) setName(savedName)
}`

  return (
    <div className="source">
      <div className="demo-bar">
        <span>
          <FileCode />
          ProjectNameForm.tsx
        </span>
        <CopyButton key={library} value={source} />
      </div>
      <Code label="ProjectNameForm.tsx" lines={source.split("\n")} numbered highlight={2} />
    </div>
  )
}

export function Examples() {
  const [library, setLibrary] = useState<Library>("shadcn")
  const label = library === "fluentui" ? "Fluent UI" : "shadcn"
  const story = library === "fluentui" ? "fluent-ui" : "shadcn"

  return (
    <section id="examples" aria-labelledby="example-title">
      <div className="container example-layout">
        <div>
          <h2 id="example-title">
            One dialog, <span>three packages.</span>
          </h2>
          <p>
            Try both UI libraries. In either one, confirm() resolves to true for Discard and false for
            Keep&nbsp;editing.
          </p>
        </div>
        <Link
          className="text-link"
          href={`${links.storybook}?path=/story/${story}-${library}-modals-manager--confirmation`}
        >
          Open in Storybook <ArrowUpRight />
        </Link>
        <ol className="chain">
          <Layer level={0} name="modal-core" description="Manages the dialog stack and returns the user’s choice." />
          <Layer
            level={1}
            name="react-modals"
            description="Gives React a confirm() helper and subscribes to updates."
          />
          <Layer
            level={2}
            name={`${library}-modals-manager`}
            description={`Renders the confirmation dialog with ${label} components.`}
          />
        </ol>
        <div className="demo">
          <Source library={library} />
          <ModalPreview library={library} onChange={setLibrary} />
        </div>
      </div>
    </section>
  )
}
