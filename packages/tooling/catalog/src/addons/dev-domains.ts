import { defineAddon, type Contribution } from "@buildkitgg/scaffolder"
import { dependency } from "../files.js"

/**
 * A stable HTTPS address for the app on each computer, and one for each Git worktree. `pnpm dev` keeps working without
 * it, since the address needs a one-time setup that trusts a local certificate.
 */
export const devDomains = defineAddon({
  id: "@buildkit/dev-domains",
  version: "1.0.0",
  title: "Local URLs",
  description: "A stable HTTPS address for the app and each of its Git worktrees, such as https://my-app.localhost.",
  packages: { "@buildkitgg/dev-domains": ">=0.2 <1" },
  contribute: (ctx): Contribution[] => [
    dependency(ctx, "@buildkitgg/dev-domains", true),
    { kind: "script", name: "dev:url", command: "dev-domains run app" }
  ],
  nextSteps: () => [
    "Run pnpm exec dev-domains setup once on each computer, then pnpm dev:url to open the app at its own local address."
  ]
})
