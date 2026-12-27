import react from "@vitejs/plugin-react"
import { defineConfig, lazyPlugins } from "vite-plus"
import { securityTags } from "./securityTags"

export default defineConfig(({ command }) => {
  const base = process.env.PAGES_BASE ?? "/"

  return {
    base,
    plugins: lazyPlugins(() => [react({ compiler: true }), securityTags()]),
    define: {
      __DOCS_URL__: JSON.stringify(command === "serve" ? "http://127.0.0.1:4180/docs/" : `${base}docs/`),
      __STORYBOOK_URL__: JSON.stringify(command === "serve" ? "http://127.0.0.1:6009/" : `${base}storybook/`)
    }
  }
})
