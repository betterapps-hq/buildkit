import { createAlertManager } from "@buildkitgg/fluentui-alerts-manager"

/** Shows an alert from any code: `alerts.success({ title: "Saved" })`. It appears in the page's `<AlertRegion>`. */
export const alerts = createAlertManager()
