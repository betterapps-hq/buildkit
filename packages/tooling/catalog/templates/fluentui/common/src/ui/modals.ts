import { createModalManager } from "@buildkitgg/fluentui-modals-manager"

/** Opens a dialog from any code and waits for the answer: `await modals.confirm({ title: "Delete draft?" })`. */
export const modals = createModalManager()
