import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { isErrnoException, isProcessAlive, PORTLESS_HEADER } from "portless"
import type { Project } from "../domains/resolve.js"
import { requestProxy } from "./probe.js"
import { runProcess } from "./process.js"
import { stateDirectory } from "./state.js"
import { isWildcardProxy, wildcardNotice } from "./wildcard.js"

const cli = fileURLToPath(new URL("./cli.js", import.meta.resolve("portless")))

export function proxyEnvironment(project: Project): NodeJS.ProcessEnv {
  const proxy = project.config.proxy
  const caPath = path.join(stateDirectory(), "ca.pem")

  return {
    ...process.env,
    npm_command: undefined,
    PNPM_SCRIPT_SRC_DIR: undefined,
    NODE_EXTRA_CA_CERTS: process.env.NODE_EXTRA_CA_CERTS || (proxy.https && existsSync(caPath) ? caPath : undefined),
    PORTLESS: "1",
    PORTLESS_TLD: (proxy.domains ?? [project.config.domain]).join(","),
    PORTLESS_PORT: String(proxy.port),
    PORTLESS_HTTPS: proxy.https ? "1" : "0",
    PORTLESS_LAN: "0",
    PORTLESS_SYNC_HOSTS: proxy.syncHosts ? "1" : "0",
    PORTLESS_NGROK: "0",
    PORTLESS_TAILSCALE: "0",
    PORTLESS_FUNNEL: "0",
    PORTLESS_NETBIRD: "0",
    PORTLESS_APP_PORT: ""
  }
}

async function readState(name: string) {
  try {
    return (await readFile(path.join(stateDirectory(), name), "utf8")).trim()
  } catch (error) {
    if (isErrnoException(error) && error.code === "ENOENT") {
      return undefined
    }

    throw error
  }
}

/** Suffixes do not limit Portless's exact routes or its per-hostname TLS certificates. */
export async function hasCompatibleProxy(project: Project, signal?: AbortSignal) {
  const pid = Number(await readState("proxy.pid"))

  if (!Number.isSafeInteger(pid) || pid <= 0 || !isProcessAlive(pid)) {
    return false
  }

  const proxy = project.config.proxy
  const port = Number(await readState("proxy.port"))
  const isHttps = existsSync(path.join(stateDirectory(), "proxy.tls"))

  if (port !== proxy.port || isHttps !== proxy.https) {
    throw new Error(
      "The shared Portless proxy has different port or TLS settings. Coordinate those settings before starting this endpoint. The proxy was left running."
    )
  }

  const headers = await requestProxy(project, `proxy.${project.config.domain}`, signal)

  if (headers[PORTLESS_HEADER.toLowerCase()] !== "1") {
    throw new Error("The configured port is not responding as Portless. The existing process was left running.")
  }

  return true
}

function runPortless(project: Project, args: string[], signal?: AbortSignal) {
  return runProcess([process.execPath, cli, ...args], { cwd: project.root, env: proxyEnvironment(project), signal })
}

async function setupProxy(project: Project, signal?: AbortSignal) {
  const { domains, port, https, wildcard } = project.config.proxy

  const result = (await hasCompatibleProxy(project, signal))
    ? { code: 0, stderr: "" }
    : await runPortless(
        project,
        [
          "proxy",
          "start",
          ...(domains ?? [project.config.domain]).flatMap((domain) => ["--tld", domain]),
          "--port",
          String(port),
          ...(https ? [] : ["--no-tls"]),
          ...(wildcard ? ["--wildcard"] : [])
        ],
        signal
      )

  // Another project can start the proxy first, so the mode is checked even after a start that succeeded.
  if (
    wildcard &&
    result.code === 0 &&
    (await hasCompatibleProxy(project, signal)) &&
    !(await isWildcardProxy(project, signal))
  ) {
    process.stderr.write(wildcardNotice(project))
  }

  return result
}

export async function proxyCommand(project: Project, action: "setup" | "status" | "doctor", signal?: AbortSignal) {
  return action === "setup"
    ? setupProxy(project, signal)
    : runPortless(project, [action === "status" ? "list" : "doctor"], signal)
}

export async function ensureProxy(project: Project, signal?: AbortSignal) {
  const result = await proxyCommand(project, "setup", signal)

  if (result.code !== 0 || !(await hasCompatibleProxy(project, signal))) {
    throw new Error("Could not start the Portless proxy. Run dev-domains setup and resolve the reported issue.")
  }
}
