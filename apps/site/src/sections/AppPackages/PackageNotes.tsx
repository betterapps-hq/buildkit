import { PackageLink } from "../../components/PackageLink"
import { ArchiveDialog } from "./parts/ArchiveDialog"
import { OfflineAlert } from "./parts/OfflineAlert"
import { OwnerField } from "./parts/OwnerField"
import { PageSize } from "./parts/PageSize"
import { ProjectTabs } from "./parts/ProjectTabs"
import { ReportsItem } from "./parts/ReportsItem"
import { ThemeSwitch } from "./parts/ThemeSwitch"
import "./package-notes.css"

const notes = [
  {
    name: "Modals",
    text: "Open a dialog from any function and await the typed answer.",
    packageName: "react-modals",
    Example: ArchiveDialog
  },
  {
    name: "Alerts",
    text: "Add, update, and dismiss inline alerts in any part of a page.",
    packageName: "react-alerts",
    Example: OfflineAlert
  },
  {
    name: "Forms",
    text: "Show each error under its field, and focus the first one to fix.",
    packageName: "shadcn-tanstack-form",
    Example: OwnerField
  },
  {
    name: "Themes",
    text: "Follow the device, or remember what each user picked.",
    packageName: "react-theme",
    Example: ThemeSwitch
  },
  {
    name: "Routing",
    text: "Keep the open tab in the URL, so links and the back button work.",
    packageName: "react-routing",
    Example: ProjectTabs
  },
  {
    name: "Preferences",
    text: "Save each user’s settings, with typed defaults.",
    packageName: "react-preferences",
    Example: PageSize
  },
  {
    name: "Configuration",
    text: "Turn a feature on for some customers, or override it while you test.",
    packageName: "react-configuration",
    Example: ReportsItem
  }
]

/** What each package does. Wide screens place the notes around the app screen; smaller ones show each part alone. */
export function PackageNotes() {
  return (
    <ul className="notes">
      {notes.map(({ name, text, packageName, Example }) => (
        <li key={name} className={`note note-${packageName}`}>
          <div className="note-example" aria-hidden="true">
            <Example />
          </div>
          <h3>
            {name}
            <span className="note-leader" aria-hidden="true" />
          </h3>
          <p>{text}</p>
          <PackageLink name={packageName} />
        </li>
      ))}
    </ul>
  )
}
