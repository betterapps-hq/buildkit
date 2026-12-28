import react from "@vitejs/plugin-react"
import { defineConfig, lazyPlugins } from "vite-plus"

export default defineConfig(({ command }) => ({
  build: { rolldownOptions: { input: ["index.html", "privacy.html"] } },
  plugins: lazyPlugins(() => [react({ compiler: true })]),
  define: {
    __DOCS_URL__: JSON.stringify(command === "serve" ? "http://127.0.0.1:4180/docs/" : "/docs/"),
    __STORYBOOK_URL__: JSON.stringify(command === "serve" ? "http://127.0.0.1:6009/" : "/storybook/")
  }
}))
