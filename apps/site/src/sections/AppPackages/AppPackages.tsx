import { AppScreen } from "./AppScreen"
import { PackageDirectory } from "./PackageDirectory"
import { PackageNotes } from "./PackageNotes"
import "./app-packages.css"

export function AppPackages() {
  return (
    <section id="app-packages" className="container app-packages" aria-labelledby="app-packages-title">
      <h2 id="app-packages-title">The logic most apps write around their components</h2>
      <p className="lead">
        A component library gives you a dialog. You still write the code that opens it, waits for an answer, and guards
        unsaved changes. The app packages are that recurring logic, written once, so your framework’s components take
        less work to use. <span className="screen-only">They run the blue parts of this screen.</span>
      </p>
      <div className="annotated">
        <AppScreen />
        <PackageNotes />
      </div>
      <PackageDirectory />
    </section>
  )
}
