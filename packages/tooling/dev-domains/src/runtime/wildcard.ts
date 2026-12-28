import { createServer } from "node:http"
import { setTimeout as delay } from "node:timers/promises"
import { resolveEndpoints, type Project } from "../domains/resolve.js"
import { listeningPort } from "./port.js"
import { requestProxy } from "./probe.js"
import { routeStore } from "./state.js"

const probeHeader = "x-dev-domains-probe"

/**
 * Whether the running proxy sends names below a route to that route. Portless doesn't record the mode it started in,
 * so this registers a temporary route and asks for a name below it.
 */
export async function isWildcardProxy(project: Project, signal?: AbortSignal) {
  const server = createServer((_request, response) => {
    response.setHeader(probeHeader, "1")
    response.end()
  })

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject)
    server.listen(0, "127.0.0.1", resolve)
  })

  const store = routeStore()
  const hostname = `dev-domains-probe-${process.pid}.${project.config.domain}`
  const isForwarded = async (name: string) => (await requestProxy(project, name, signal))[probeHeader] === "1"

  try {
    const port = listeningPort(server)

    if (port === undefined) {
      throw new Error("Could not open a local port to check the Portless proxy")
    }

    await store.register({ hostnames: [hostname], port, pid: process.pid })
    const deadline = Date.now() + 10000

    // The proxy watches the route file, so a new route takes a moment to appear.
    while (!(await isForwarded(hostname))) {
      if (Date.now() > deadline) {
        throw new Error("The shared Portless proxy isn't picking up new routes. The proxy was left running.")
      }

      await delay(50, undefined, { signal })
    }

    return await isForwarded(`below.${hostname}`)
  } finally {
    store.remove([hostname], process.pid)
    server.close()
    server.closeAllConnections()
  }
}

export function wildcardNotice(project: Project) {
  const example = `api.${resolveEndpoints(project)[0]!.hostname}`

  return `The shared Portless proxy is running without wildcard mode, so names below a server's own, such as ${example}, return 404.
To turn it on, restart the proxy from ${project.root}. Servers that are running keep their addresses.
  npx portless proxy stop
  npx @buildkitgg/dev-domains setup
`
}
