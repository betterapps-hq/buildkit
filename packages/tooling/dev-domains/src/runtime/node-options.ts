/**
 * Adds a preload to a NODE_OPTIONS value. Node reads a quoted path the way JSON writes one, which keeps spaces and
 * Windows separators intact. The preload goes last, so a loader the package manager set, such as Yarn's, runs first.
 */
export function addPreload(nodeOptions: string | undefined, file: string) {
  return [nodeOptions, `--require ${JSON.stringify(file)}`].filter(Boolean).join(" ")
}
