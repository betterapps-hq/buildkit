import { createModalManager, ModalRenderer } from "@buildkitgg/shadcn-modals-manager"
import { ProjectNameForm } from "../examples/modals/ProjectNameForm"

const modals = createModalManager()

export function Example() {
  return (
    <>
      <ProjectNameForm modals={modals} />
      <ModalRenderer manager={modals} />
    </>
  )
}
