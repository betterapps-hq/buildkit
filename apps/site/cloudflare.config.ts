import { defineConfig } from "cf/config"

export default defineConfig({
  worker: {
    name: "buildkit-website",
    compatibilityDate: "2026-12-01",
    domains: ["buildkit.gg"],
    assets: { notFoundHandling: "404-page" },
    workersDev: false,
    previewUrls: true
  }
})
