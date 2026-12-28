import { execFileSync } from "node:child_process"
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises"
import { createServer, request } from "node:http"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { expect, it, vi } from "vite-plus/test"
import { runEndpoint } from "../../dist/runtime/portless.js"
import { proxyCommand } from "../../dist/runtime/proxy.js"
import { routeStore } from "../../dist/runtime/state.js"
import { loadProject } from "../config/load.js"
import { resolveEndpoints } from "../domains/resolve.js"
import { listeningPort } from "./port.js"
import { runProcess } from "./process.js"

/**
 * A new folder by its full path. On GitHub's Windows machines the temporary folder is a short path such as `RUNNER~1`,
 * and Node 24.20 crashes when Portless watches a folder through one.
 */
async function temporaryDirectory(prefix: string) {
  return mkdtemp(path.join(await realpath(os.tmpdir()), prefix))
}

async function unusedPort() {
  const server = createServer()
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const port = listeningPort(server)

  if (port === undefined) {
    throw new Error("No port")
  }

  await new Promise<void>((resolve) => server.close(() => resolve()))

  return port
}

async function waitFor(check: () => boolean | Promise<boolean>) {
  const deadline = Date.now() + 20000

  while (Date.now() < deadline) {
    if (await check()) {
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  throw new Error("Timed out waiting for server state")
}

async function get(port: number, hostname: string, url = "/") {
  return new Promise<string>((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, path: url, headers: { host: hostname } }, (res) => {
      let body = ""
      res.on("data", (chunk) => {
        body += chunk
      })
      res.on("end", () => resolve(body))
    })

    req.on("error", reject)
    req.end()
  })
}

async function stopProxy(cwd: string, port: number) {
  const portless = fileURLToPath(new URL("./cli.js", import.meta.resolve("portless")))
  await runProcess([process.execPath, portless, "proxy", "stop"], {
    cwd,
    env: { ...process.env, PORTLESS_PORT: String(port), PORTLESS_HTTPS: "0", PORTLESS_SYNC_HOSTS: "0" },
    quiet: true
  })
}

it("isolates real repositories and linked worktrees, rejects takeover, and cleans owned routes", async () => {
  const root = await temporaryDirectory("buildkit-integration-")
  const state = path.join(root, "state")
  const primary = path.join(root, "repo one")
  const secondary = path.join(root, "repo two")

  const worktreeParent =
    process.platform === "win32" ? "D:/system/worktrees/buildkit" : path.join(os.tmpdir(), "buildkit-worktrees")

  await mkdir(worktreeParent, { recursive: true })
  const worktree = path.join(worktreeParent, path.basename(root))
  const previous = process.env.PORTLESS_STATE_DIR
  process.env.PORTLESS_STATE_DIR = state
  const port = await unusedPort()
  const controllers: AbortController[] = []
  const running: Promise<number>[] = []
  const git = (...args: string[]) => execFileSync("git", ["-C", primary, ...args], { stdio: "pipe" })

  try {
    for (const [directory, project] of [
      [primary, "first"],
      [secondary, "second"]
    ]) {
      await mkdir(directory!, { recursive: true })
      await writeFile(
        path.join(directory!, "server.mjs"),
        'import {createServer} from "node:http"; createServer((req,res)=>res.end(process.env.DEV_DOMAINS_ORIGIN)).listen(Number(process.env.PORT),"127.0.0.1")'
      )
      await writeFile(
        path.join(directory!, "dev-domains.json"),
        JSON.stringify({
          project,
          domain: project === "second" ? "second.test" : "first.test",
          proxy: { port, https: false, syncHosts: false },
          endpoints: {
            app: {
              command: [process.execPath, "server.mjs"],
              primaryName: "local",
              name: "{worktree}.local"
            }
          }
        })
      )
    }

    git("init", "--quiet")
    git("add", ".")
    git(
      "-c",
      "user.name=Buildkit tests",
      "-c",
      "user.email=tests@example.invalid",
      "-c",
      "core.hooksPath=/dev/null",
      "commit",
      "--quiet",
      "-m",
      "fixture"
    )
    git("worktree", "add", "--detach", worktree, "HEAD")
    const projects = await Promise.all([primary, secondary, worktree].map((directory) => loadProject(directory)))
    expect(projects[2]!.worktree).not.toBeNull()
    expect((await proxyCommand(projects[0]!, "setup")).code).toBe(0)

    for (const project of projects) {
      const endpoint = resolveEndpoints(project)[0]!
      const controller = new AbortController()
      controllers.push(controller)
      running.push(runEndpoint(project, endpoint, controller.signal, false))
    }

    await waitFor(() => routeStore().loadRoutes().length === 3)
    const routes = routeStore().loadRoutes()
    expect(new Set(routes.map((route) => route.port)).size).toBe(3)

    for (const project of projects) {
      const endpoint = resolveEndpoints(project)[0]!
      let last = ""

      try {
        await waitFor(async () => {
          last = await get(port, endpoint.hostname)

          return last === endpoint.origin
        })
      } catch {
        throw new Error(
          `Expected ${endpoint.origin}; received ${last.slice(-1600) + JSON.stringify(routeStore().loadRoutes({ includeStale: true }))}`
        )
      }
    }

    await expect(runEndpoint(projects[0]!, resolveEndpoints(projects[0]!)[0]!, undefined, true)).rejects.toThrow(
      "already in use"
    )
    expect(routeStore().loadRoutes().length).toBe(3)
    controllers[0]!.abort()
    await running[0]
    expect(routeStore().loadRoutes().length).toBe(2)
    const survivor = resolveEndpoints(projects[1]!)[0]!
    expect(await get(port, survivor.hostname)).toBe(survivor.origin)
    const packedCli = fileURLToPath(new URL("../../dist/cli/main.js", import.meta.url))
    const help = await runProcess([process.execPath, packedCli, "--help"], { cwd: primary, quiet: true })
    expect(help.code).toBe(0)
    expect(await readFile(path.join(primary, "dev-domains.json"), "utf8")).toContain("first")
  } finally {
    controllers.forEach((controller) => controller.abort())
    await Promise.allSettled(running)
    expect(routeStore().loadRoutes().length).toBe(0)
    await stopProxy(root, port)

    try {
      git("worktree", "remove", "--force", worktree)
    } catch {
      /* Setup may fail before creation. */
    }

    if (previous === undefined) {
      delete process.env.PORTLESS_STATE_DIR
    } else {
      process.env.PORTLESS_STATE_DIR = previous
    }

    await rm(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
})

it("lets a server call its own address, and reaches names below it after a restart in wildcard mode", async () => {
  const root = await temporaryDirectory("buildkit-wildcard-")
  const port = await unusedPort()
  const controller = new AbortController()
  let running: Promise<number> | undefined
  vi.stubEnv("PORTLESS_STATE_DIR", path.join(root, "state"))
  const stderr = vi.spyOn(process.stderr, "write")

  try {
    await writeFile(
      path.join(root, "server.mjs"),
      `import { createServer } from "node:http"
      createServer(async (request, response) => {
        const own = request.url === "/own" ? await fetch(process.env.DEV_DOMAINS_ORIGIN) : undefined
        response.end(own ? "own address: " + (await own.text()) : request.headers.host)
      }).listen(Number(process.env.PORT), "127.0.0.1")`
    )
    await writeFile(
      path.join(root, "dev-domains.json"),
      JSON.stringify({
        project: "shop",
        proxy: { port, https: false, syncHosts: false },
        endpoints: { app: { command: [process.execPath, "server.mjs"], primaryName: "{project}" } }
      })
    )
    const plain = await loadProject(root)
    const project = { ...plain, config: { ...plain.config, proxy: { ...plain.config.proxy, wildcard: true } } }
    expect((await proxyCommand(plain, "setup")).code).toBe(0)
    running = runEndpoint(project, resolveEndpoints(project)[0]!, controller.signal, true)
    await waitFor(async () => (await get(port, "shop.localhost")) === "shop.localhost")
    expect(await get(port, "shop.localhost", "/own")).toBe(`own address: shop.localhost:${port}`)
    expect(stderr.mock.calls.join("")).toContain("running without wildcard mode")
    expect(await get(port, "api.shop.localhost")).toContain("not_found")

    stderr.mockClear()
    await stopProxy(root, port)
    expect((await proxyCommand(project, "setup")).code).toBe(0)
    expect(await get(port, "api.shop.localhost")).toBe("api.shop.localhost")
    expect(stderr.mock.calls.join("")).not.toContain("wildcard")
  } finally {
    controller.abort()
    await running
    await stopProxy(root, port)
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    await rm(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
})
