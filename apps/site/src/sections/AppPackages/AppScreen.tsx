import { ArchiveDialog } from "./parts/ArchiveDialog"
import { OfflineAlert } from "./parts/OfflineAlert"
import { OwnerField } from "./parts/OwnerField"
import { PageSize } from "./parts/PageSize"
import { ProjectTabs } from "./parts/ProjectTabs"
import { ReportsItem } from "./parts/ReportsItem"
import { ThemeSwitch } from "./parts/ThemeSwitch"
import "./app-screen.css"

const projects = [
  { name: "Website redesign", owner: "Maya Patel", status: "Active" },
  { name: "Mobile app", owner: "Leo Kim", status: "Active" },
  { name: "Design system" },
  { name: "Team handbook", owner: "Maya Patel", status: "Active" }
]

/** A picture of an app. Everything a package runs is blue, and the notes beside it say which one. */
export function AppScreen() {
  return (
    <div className="app-screen" aria-hidden="true">
      <div className="app-screen-bar">
        <ReportsItem />
        <span>Projects</span>
        <span>Team</span>
        <ThemeSwitch />
      </div>
      <div className="app-screen-title">Projects</div>
      <ProjectTabs />
      <OfflineAlert />
      <div className="app-screen-rows">
        {projects.map(({ name, owner, status }) => (
          <div key={name}>
            <span>{name}</span>
            {owner ? (
              <>
                <span>{owner}</span>
                <span>{status}</span>
              </>
            ) : (
              <OwnerField />
            )}
          </div>
        ))}
      </div>
      <div className="app-screen-foot">
        <PageSize />
      </div>
      <ArchiveDialog />
    </div>
  )
}
