import { catalogVersion } from "./version.js"

/** Pins for every package the generated apps depend on. Check that a version is on npm before you pin it. */
export const versions = {
  // The CLI and the catalog release together, so an app pins the CLI at the catalog's own version.
  "@buildkitgg/cli": catalogVersion,
  "@tanstack/react-router": "1.170.46",
  "@tanstack/react-start": "1.169.4",
  react: "19.3.1",
  "react-dom": "19.3.1",
  vite: "8.3.5",
  "@vitejs/plugin-react": "6.1.2",
  "oxc-transform-react": "0.155.0",
  typescript: "7.0.2",
  "@types/react": "19.3.0",
  "@types/react-dom": "19.3.0",
  "@types/node": "24.19.2",
  oxlint: "1.89.0",
  oxfmt: "0.74.0",
  "@lingui/core": "6.10.1",
  "@lingui/react": "6.10.1",
  "@lingui/cli": "6.10.1",
  "@lingui/vite-plugin": "6.10.1",
  "@buildkitgg/shadcn-sync": "0.2.0",
  "@buildkitgg/shadcn-tanstack-form": "0.2.0",
  "@base-ui/react": "1.10.0",
  "@buildkitgg/fluentui-tanstack-form": "0.2.0",
  "@fluentui/react-components": "9.75.3",
  "@fluentui/react-datepicker-compat": "0.6.42",
  "@fluentui/react-timepicker-compat": "0.4.44",
  "@tanstack/react-form": "1.33.6",
  "lucide-react": "1.96.0",
  tailwindcss: "4.3.5",
  "@tailwindcss/vite": "4.3.5"
} satisfies Record<string, string>
