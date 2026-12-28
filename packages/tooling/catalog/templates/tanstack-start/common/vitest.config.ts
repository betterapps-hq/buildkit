import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"
import { vitePlugins } from "./src/generated/buildkit/config"

// Tests run without Start's plugin, which builds routes and server functions. Add-ons' `pre` plugins compile app code,
// such as translated text, so tests need them too.
export default defineConfig({
  plugins: [...vitePlugins.pre, react({ compiler: true })],
  test: {
    environment: "happy-dom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/testing/setup.ts"]
  }
})
