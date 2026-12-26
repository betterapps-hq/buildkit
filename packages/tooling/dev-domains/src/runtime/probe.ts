import { readFile } from "node:fs/promises"
import http from "node:http"
import https from "node:https"
import path from "node:path"
import type { Project } from "../domains/resolve.js"
import { stateDirectory } from "./state.js"

/** Asks the running proxy for `hostname` and returns the response's headers. HTTPS is verified with Portless's CA. */
export async function requestProxy(project: Project, hostname: string, signal?: AbortSignal) {
  const { port, https: isHttps } = project.config.proxy
  const ca = isHttps ? await readFile(path.join(stateDirectory(), "ca.pem")) : undefined
  const request = isHttps ? https.request : http.request

  return new Promise<http.IncomingHttpHeaders>((resolve, reject) => {
    const req = request(
      {
        host: "127.0.0.1",
        port,
        method: "HEAD",
        path: "/",
        // Portless issues a certificate per server name, so every probe shares this one.
        servername: `proxy.${project.config.domain}`,
        ca,
        headers: { host: hostname },
        signal: AbortSignal.any([AbortSignal.timeout(10000), ...(signal ? [signal] : [])])
      },
      (response) => {
        response.resume()
        resolve(response.headers)
      }
    )

    req.once("error", reject)
    req.end()
  })
}
