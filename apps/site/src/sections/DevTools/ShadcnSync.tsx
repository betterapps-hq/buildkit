import { Component } from "lucide-react"
import { useState } from "react"
import { Code, type CodeLine } from "../../components/Code/Code"
import { Panel } from "./Panel"
import { ToolSlab } from "./ToolSlab"
import "./shadcn-sync.css"

const fluentIcons = "@buildkitgg/shadcn-icons-fluent"

/** The installer's questions, with the value each choice has as a flag. The first choice is the installer's default. */
const options = [
  {
    id: "base",
    name: "Primitives",
    choices: { base: "Base UI", radix: "Radix", aria: "React Aria" }
  },
  {
    id: "style",
    name: "Style",
    choices: {
      nova: "Nova",
      vega: "Vega",
      maia: "Maia",
      lyra: "Lyra",
      mira: "Mira",
      luma: "Luma",
      sera: "Sera",
      rhea: "Rhea"
    }
  },
  {
    id: "theme",
    name: "Color theme",
    choices: {
      neutral: "Neutral",
      stone: "Stone",
      zinc: "Zinc",
      gray: "Gray",
      mauve: "Mauve",
      olive: "Olive",
      mist: "Mist",
      taupe: "Taupe"
    }
  },
  {
    id: "icons",
    name: "Icons",
    choices: {
      lucide: "Lucide",
      tabler: "Tabler",
      hugeicons: "Hugeicons",
      phosphor: "Phosphor",
      remixicon: "Remix Icon",
      [fluentIcons]: "Fluent UI",
      "@acme/icons": "Your own adapter"
    }
  }
] as const

const defaults = { base: "base", style: "nova", theme: "neutral", icons: "lucide" }

/** The install command, with a flag for every choice that isn't the default. */
function installCommand(picks: typeof defaults) {
  const flags = options.flatMap(({ id }) => (picks[id] === defaults[id] ? [] : [`  --${id} ${picks[id]}`]))

  return ["pnpm dlx @buildkitgg/shadcn-sync", ...flags].map((line, index) =>
    index < flags.length ? `${line} \\` : line
  )
}

/** What comes after installing, switching to icons other than the ones picked. */
function usage(icons: string): CodeLine[] {
  const [name, value] = icons === fluentIcons ? ["Lucide", "lucide"] : ["Fluent UI", fluentIcons]

  return [
    "",
    "// Use the components",
    {
      wide: ['import { Button } from "@buildkitgg/shadcn"'],
      narrow: ["import { Button } from", '  "@buildkitgg/shadcn"']
    },
    "",
    {
      wide: [`# Switch to ${name} icons`, "pnpm exec shadcn-sync set \\", `  --icons ${value}`, ""],
      narrow: []
    },
    "# Get the latest components",
    "pnpm exec shadcn-sync update"
  ]
}

export function ShadcnSync() {
  const [picks, setPicks] = useState(defaults)

  return (
    <ToolSlab
      packageName="shadcn-sync"
      name="shadcn sync"
      Icon={Component}
      purpose="Builds shadcn’s own components into a package inside your app. They stay out of your source folder, where editing one button would change every screen."
    >
      <div className="slab-panels sync-panels">
        <Panel title="You pick the version" text="The installer asks for each one, and you can change your mind later">
          <div className="sync-options">
            {options.map(({ id, name, choices }) => (
              <fieldset key={id}>
                <legend>{name}</legend>
                <div className="sync-choices">
                  {Object.entries(choices).map(([value, label]) => (
                    <label key={value}>
                      <input
                        type="radio"
                        name={`shadcn-sync-${id}`}
                        checked={picks[id] === value}
                        onChange={() => setPicks({ ...picks, [id]: value })}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        </Panel>
        <Panel title="Your app imports it" text="Restyle the components with CSS variables">
          <Code lines={["# Set it up", ...installCommand(picks), ...usage(picks.icons)]} />
        </Panel>
      </div>
    </ToolSlab>
  )
}
