import base from "@buildkitgg/oxlint-config/base"
import { defineConfig } from "oxlint"

// Buildkit's rules, the anti-slop ones included. To change one, add it under `rules`: the last setting wins.
export default defineConfig({
  extends: [base],
  options: { reportUnusedDisableDirectives: "error" },
  ignorePatterns: ["dist/**", ".output/**", "src/generated/buildkit/**", "src/routeTree.gen.ts"]
})
