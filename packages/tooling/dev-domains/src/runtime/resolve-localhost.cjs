// @ts-check
// Preloaded into the Node.js processes a server starts. Browsers send every name ending in .localhost to this computer
// without asking, but Node asks the operating system, and Windows only knows `localhost` itself. It's plain CommonJS so
// Node can preload it from the source folder and from the build alike.
const dns = require("node:dns")
const { syncBuiltinESMExports } = require("node:module")

const localName = /\.localhost\.?$/i

/** @param {(hostname: string, ...rest: never[]) => unknown} lookup */
function withLocalNames(lookup) {
  /**
   * @param {string} hostname
   * @param {never[]} rest
   */
  const localLookup = (hostname, ...rest) => lookup(localName.test(hostname) ? "localhost" : hostname, ...rest)

  // Node marks dns.lookup with a private symbol that tells util.promisify what to return, so the marks move too.
  return Object.defineProperties(localLookup, Object.getOwnPropertyDescriptors(lookup))
}

Object.assign(dns, { lookup: withLocalNames(dns.lookup) })

Object.assign(dns.promises, { lookup: withLocalNames(dns.promises.lookup) })

// `import { lookup } from "node:dns"` reads a copy that only this call refreshes.
syncBuiltinESMExports()
