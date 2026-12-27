import {
  Bell,
  Braces,
  PanelsTopLeft,
  Route,
  SlidersHorizontal,
  SunMoon,
  TextCursorInput,
  ToggleRight,
  type LucideIcon
} from "lucide-react"
import { PackageLink } from "../../components/PackageLink"
import "./package-directory.css"

type DirectoryEntry = {
  name: string
  Icon: LucideIcon
  summary: string
  core?: string
  react?: string
  /** Libraries an app already has that do the core's and the React bindings' work. */
  libraries?: readonly string[]
  adapters?: readonly string[]
}

const entries: DirectoryEntry[] = [
  {
    name: "Modals",
    Icon: PanelsTopLeft,
    summary: "Nested dialogs, forms, and unsaved edits",
    core: "modal-core",
    react: "react-modals",
    adapters: ["shadcn-modals-manager", "fluentui-modals-manager"]
  },
  {
    name: "Alerts",
    Icon: Bell,
    summary: "Inline messages that stay until they’re cleared",
    core: "alert-core",
    react: "react-alerts",
    adapters: ["shadcn-alerts-manager", "fluentui-alerts-manager"]
  },
  {
    name: "Forms",
    Icon: TextCursorInput,
    summary: "Fields with labels, errors, and focus handled",
    libraries: ["React Hook Form", "TanStack Form"],
    adapters: ["shadcn-react-hook-form", "shadcn-tanstack-form", "fluentui-react-hook-form", "fluentui-tanstack-form"]
  },
  {
    name: "Themes",
    Icon: SunMoon,
    summary: "Light, dark, system, or a theme of your own",
    core: "theme-core",
    react: "react-theme",
    adapters: ["shadcn-theme", "fluentui-theme"]
  },
  {
    name: "Routing",
    Icon: Route,
    summary: "Tabs and panels that follow the URL",
    core: "router-core",
    react: "react-routing",
    adapters: ["react-router", "tanstack-router"]
  },
  {
    name: "Preferences",
    Icon: SlidersHorizontal,
    summary: "Saved in the browser, with JSON export",
    core: "preferences-core",
    react: "react-preferences"
  },
  {
    name: "Configuration",
    Icon: ToggleRight,
    summary: "Rollout switches, experiments, and limits",
    core: "configuration-core",
    react: "react-configuration"
  },
  {
    name: "Utilities",
    Icon: Braces,
    summary: "Everyday TypeScript helpers in one import",
    core: "typescript-utils"
  }
]

export function PackageDirectory() {
  return (
    <div id="all-app-packages" className="directory">
      <div className="directory-intro">
        <h3>All the app packages</h3>
        <p>
          Use a core on its own, add the React bindings, or install an adapter for the library you already have. They’re
          all on npm under @buildkitgg.
        </p>
      </div>
      <div className="directory-columns directory-heading" aria-hidden="true">
        <span>What it handles</span>
        <span>TypeScript core</span>
        <span>React bindings</span>
        <span>Adapters</span>
      </div>
      <ul>
        {entries.map(({ name, Icon, summary, core, react, libraries, adapters }) => (
          <li key={name} className="directory-columns directory-row">
            <div className="directory-about">
              <span className="directory-icon">
                <Icon />
              </span>
              <h4>{name}</h4>
              <p>{summary}</p>
            </div>
            <dl>
              <div>
                <dt>Core</dt>
                <dd>{core ? <PackageLink name={core} /> : "No core needed"}</dd>
              </div>
              {(react || libraries) && (
                <div>
                  <dt>React</dt>
                  <dd>
                    {react && <PackageLink name={react} />}
                    {libraries?.map((library) => (
                      <span key={library} className="directory-library">
                        {library}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
              {(react || libraries) && (
                <div>
                  <dt>Adapters</dt>
                  <dd>
                    {adapters?.map((adapter) => <PackageLink key={adapter} name={adapter} />) ?? "No adapter needed"}
                  </dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  )
}
