import { createModalManager, ModalRenderer } from "@buildkitgg/fluentui-modals-manager"
import { FluentProvider, webLightTheme } from "@fluentui/react-components"
import { ProjectNameForm } from "../examples/modals/ProjectNameForm"

const modals = createModalManager()

export function Example() {
  return (
    <FluentProvider theme={webLightTheme}>
      <ProjectNameForm modals={modals} />
      <ModalRenderer manager={modals} />
    </FluentProvider>
  )
}
