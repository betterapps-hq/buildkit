import { FileCode } from "lucide-react"
import type { ReactNode } from "react"
import { Code, type CodeLine } from "../components/Code/Code"
import { PackageLink } from "../components/PackageLink"
import "./package-layers.css"

const assets = import.meta.env.BASE_URL

const archive: CodeLine[] = [
  "import { createModalManager } from",
  '  "@buildkitgg/shadcn-modals-manager"',
  "",
  {
    wide: ["export const modals = createModalManager()"],
    narrow: ["export const modals =", "  createModalManager()"]
  },
  "",
  {
    wide: [
      "export async function confirmArchive(project: Project) {",
      "  const confirmed = await modals.confirm({",
      "    title: `Archive ${project.name}?`,",
      '    description: "Your team can restore it later.",',
      '    confirmLabel: "Archive"',
      "  })"
    ],
    narrow: [
      "export async function confirmArchive(",
      "  project: Project",
      ") {",
      "  const confirmed =",
      "    await modals.confirm({",
      "      title:",
      "        `Archive ${project.name}?`,",
      '      confirmLabel: "Archive"',
      "    })"
    ]
  },
  "",
  "  if (confirmed) {",
  "    await archiveProject(project)",
  "  }",
  "}"
]

const layers: { name: string; packageName: string; text: ReactNode }[] = [
  {
    name: "Adapter",
    packageName: "shadcn-modals-manager",
    text: "Draws the dialog with your component library. Use the shadcn or Fluent UI adapter, or write your own."
  },
  {
    name: "React bindings",
    packageName: "react-modals",
    text: (
      <>
        Gives React the <code>confirm()</code> helper and updates the screen when a dialog opens or closes.
      </>
    )
  },
  {
    name: "TypeScript core",
    packageName: "modal-core",
    text: "Tracks open dialogs, their answers, and what may close them. It works without a framework."
  }
]

export function PackageLayers() {
  return (
    <section className="layers" aria-labelledby="layers-title">
      <div className="container layers-columns">
        <div>
          <h2 id="layers-title">How a package fits your app</h2>
          <p className="lead">
            Take the archive dialog above. You install one adapter, and it brings the two layers below it. Your code
            calls <code>confirm()</code> and gets <code>true</code> or <code>false</code> back.
          </p>
          <figure className="editor">
            <figcaption>
              <FileCode />
              archive.ts
            </figcaption>
            <Code lines={archive} />
          </figure>
        </div>
        <div>
          <div className="layers-art">
            <img
              src={`${assets}layers.webp`}
              srcSet={`${assets}layers-720.webp 720w, ${assets}layers.webp 1200w`}
              sizes="min(700px, 135vw)"
              width="1200"
              height="1200"
              loading="lazy"
              alt="Three layers, one above the other: the archive dialog on top, react-modals under it, and modal-core at the bottom."
            />
          </div>
          <ul className="layer-list">
            {layers.map(({ name, packageName, text }) => (
              <li key={name}>
                <h3>{name}</h3>
                <PackageLink name={packageName} />
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
