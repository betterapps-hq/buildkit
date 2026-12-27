import { LayoutTemplate } from "lucide-react"
import { Code, type CodeLine } from "../../components/Code/Code"
import { CodeText } from "../../components/Code/CodeText"
import type { Token } from "../../components/Code/tokenize"
import { Panel } from "./Panel"
import { ToolSlab } from "./ToolSlab"
import "./scaffolder.css"

const template: CodeLine[] = [
  "export const app = defineTemplate({",
  '  id: "app",',
  '  title: "App",',
  '  description: "A web app",',
  '  target: "web",',
  {
    wide: ['  required: ["@acme/lint", "@acme/auth"],'],
    narrow: ["  required: [", '    "@acme/lint",', '    "@acme/auth"', "  ],"]
  },
  "  questions: [",
  {
    wide: ['    { use: "database", default: "@acme/db-sqlite" },'],
    narrow: ["    {", '      use: "database",', '      default: "@acme/db-sqlite"', "    },"]
  },
  '    "localization"',
  "  ]",
  "})"
]

/** A question in the terminal, padded so the answers line up. */
function answered(question: string, answer: string): Token[] {
  return [
    { text: `${question.padEnd(22)} `, kind: "text" },
    { text: answer, kind: "string" }
  ]
}

const says = (text: string): Token[] => [{ text, kind: "text" }]

const terminal: CodeLine[] = [
  "$ npx @acme/cli create app my-app",
  "",
  answered("Add a database?", "Yes"),
  answered("Which one?", "SQLite"),
  answered("Add localization?", "Yes"),
  "",
  says("Planned 23 changes."),
  says("Nothing has been written yet."),
  "",
  answered("Apply these changes?", "Yes")
]

const changes = [
  { command: ["pnpm acme add i18n"], text: "Add something they skipped at the start" },
  { command: ["pnpm acme add db-postgres", " --replace db-sqlite"], text: "Swap one choice for another" },
  { command: ["pnpm acme upgrade"], text: "Get your latest template, merged with the code they’ve edited since" }
]

export function Scaffolder() {
  return (
    <ToolSlab
      packageName="scaffolder"
      name="Scaffolder"
      Icon={LayoutTemplate}
      purpose="Creates projects from your team’s template, then keeps them up to date. Publish the template on npm, or build your own CLI around it."
    >
      <div className="slab-panels scaffolder-panels">
        <Panel title="You write the template" text="Some add-ons come with every project, and some are a choice">
          <Code lines={template} />
        </Panel>
        <Panel title="Someone creates a project" text="They see the plan before anything is written">
          <Code lines={terminal} />
        </Panel>
      </div>
      <div className="changes">
        <h4>They change it later</h4>
        <ul>
          {changes.map(({ command, text }) => (
            <li key={text}>
              <code>
                {command.map((part) => (
                  <span key={part}>
                    <CodeText text={part} />
                  </span>
                ))}
              </code>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="ready-made">
        <p>
          No template yet? Buildkit’s own creates a TanStack Start app, with a component library and form fields if you
          want them.
        </p>
        <code>
          <CodeText text="npx @buildkitgg/cli create app my-app" />
        </code>
      </div>
    </ToolSlab>
  )
}
