import { mkdtemp, rm, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { createProxyServer } from "portless"
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test"
import { configSchema } from "../config/schema.js"
import { listeningPort } from "./port.js"
import { proxyCommand } from "./proxy.js"
import { routeStore } from "./state.js"

let state: string

beforeEach(async () => {
  state = await mkdtemp(path.join(os.tmpdir(), "buildkit-wildcard-"))
  vi.stubEnv("PORTLESS_STATE_DIR", state)
})

afterEach(async () => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  await rm(state, { recursive: true, force: true })
})

/** Runs setup against a live Portless proxy in the given mode and returns what it wrote to stderr. */
async function setupAgainst(proxy: { strict: boolean }, options: { wildcard?: boolean }) {
  const server = createProxyServer({ getRoutes: () => routeStore().loadRoutes(), proxyPort: 80, ...proxy })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const write = vi.spyOn(process.stderr, "write").mockReturnValue(true)

  try {
    const port = listeningPort(server)!
    await writeFile(path.join(state, "proxy.pid"), String(process.pid))
    await writeFile(path.join(state, "proxy.port"), String(port))

    const config = configSchema.parse({
      project: "shop",
      proxy: { port, https: false, ...options },
      endpoints: { app: { command: ["node"], primaryName: "{project}" } }
    })

    const result = await proxyCommand({ config, root: "/work/shop", worktree: null, file: undefined }, "setup")
    expect(result.code).toBe(0)
    expect(routeStore().loadRoutes({ includeStale: true })).toEqual([])

    return write.mock.calls.map(([text]) => String(text)).join("")
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
}

it("says how to restart a running proxy that doesn't forward names below a server's own", async () => {
  const notice = await setupAgainst({ strict: true }, { wildcard: true })
  expect(notice).toContain("such as api.shop.localhost, return 404")
  expect(notice).toContain("from /work/shop")
  expect(notice).toContain("npx portless proxy stop\n  npx @buildkitgg/dev-domains setup\n")
})

it.each([
  ["the proxy already forwards them", { strict: false }, { wildcard: true }],
  ["the project doesn't ask for them", { strict: true }, {}]
])("says nothing when %s", async (_reason, proxy, options) => {
  expect(await setupAgainst(proxy, options)).toBe("")
})
