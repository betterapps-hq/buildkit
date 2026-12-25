import { execFile } from "node:child_process"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { promisify } from "node:util"
import { afterEach, beforeEach, expect, it } from "vite-plus/test"
import { configSchema } from "../config/schema.js"
import { resolveEndpoints } from "../domains/resolve.js"
import { serverEnvironment } from "./command.js"
import { addPreload } from "./node-options.js"

let root: string

beforeEach(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), "buildkit-lookup-"))
})

afterEach(() => rm(root, { recursive: true, force: true }))

const config = configSchema.parse({ project: "shop", endpoints: { app: { command: ["node"] } } })
const endpoint = resolveEndpoints({ config, root: ".", worktree: null, file: undefined })[0]!

/** Runs a module in Node.js with the environment a server gets, and returns the JSON it prints. */
async function runInServer(source: string, nodeOptions?: string) {
  const env = serverEnvironment(endpoint, 4555, { ...process.env, NODE_OPTIONS: nodeOptions })
  const { stdout } = await promisify(execFile)(process.execPath, ["--input-type=module", "-e", source], { env })

  return JSON.parse(stdout)
}

it("looks up names ending in .localhost as localhost, on top of a preload the user already set", async () => {
  // Stands in for the operating system: it answers every lookup with the name it was asked for.
  const recorder = path.join(root, "user preload", "record.cjs")
  await mkdir(path.dirname(recorder))
  await writeFile(
    recorder,
    `const dns = require("node:dns")
    dns.lookup = (hostname, options, callback) => callback(null, hostname, 4)
    dns.promises.lookup = async (hostname) => ({ address: hostname, family: 4 })`
  )

  const asked = await runInServer(
    `import { lookup } from "node:dns"
    import { lookup as lookupPromise } from "node:dns/promises"
    const names = ["shop.localhost", "API.Shop.LOCALHOST.", "localhost.example.com", "notlocalhost"]
    const callback = (name) => new Promise((resolve) => lookup(name, {}, (error, address) => resolve(address)))
    const promise = async (name) => (await lookupPromise(name)).address
    console.log(JSON.stringify([await Promise.all(names.map(callback)), await Promise.all(names.map(promise))]))`,
    addPreload(undefined, recorder)
  )

  const expected = ["localhost", "localhost", "localhost.example.com", "notlocalhost"]
  expect(asked).toEqual([expected, expected])
})

it("resolves a server's own name to this computer and keeps the shape of a promisified lookup", async () => {
  const result = await runInServer(
    `import { lookup } from "node:dns"
    import { promisify } from "node:util"
    console.log(JSON.stringify(await promisify(lookup)("shop.localhost", { family: 4 })))`
  )

  expect(result).toEqual({ address: "127.0.0.1", family: 4 })
})
