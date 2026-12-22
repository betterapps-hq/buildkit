import { createHash, randomBytes } from "node:crypto"
import {
  closeSync,
  mkdirSync,
  openSync,
  readdirSync,
  renameSync,
  rmdirSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync
} from "node:fs"
import { basename, dirname, join } from "node:path"
import { setTimeout as delay } from "node:timers/promises"
import { z } from "zod"

const retryCodes = new Set(["EPERM", "EACCES", "EBUSY"])
const codedError = z.object({ code: z.string() })

/** The code of a Node error, such as `ENOENT`. */
export function errorCode(cause: unknown): string | undefined {
  return cause instanceof Error ? codedError.safeParse(cause).data?.code : undefined
}

/** Exact hash of a file's bytes, for the journal. `absent` when the file doesn't exist. */
export function rawHash(content: string | undefined): string {
  return content === undefined ? "absent" : createHash("sha256").update(content).digest("hex")
}

/**
 * Retries operations that Windows fails while another process, such as an indexer or antivirus, holds the file. Each
 * wait doubles up to half a second, so the default attempts wait about five and a half seconds in all.
 */
export async function withRetries<T>(operation: () => T, attempts = 16): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return operation()
    } catch (error) {
      const code = errorCode(error)

      if (attempt >= attempts - 1 || code === undefined || !retryCodes.has(code)) {
        throw error
      }

      await delay(Math.min(10 * 2 ** attempt, 500))
    }
  }
}

/** Removes a folder and everything in it. Node retries the removal while Windows holds a file in it. */
export function removeTree(path: string): void {
  rmSync(path, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
}

function tempPath(path: string): string {
  return join(dirname(path), `.${basename(path)}.${randomBytes(6).toString("hex")}.tmp`)
}

/** Creates the folders above a file, returning the ones it created, outermost first. */
export function ensureParent(path: string): string[] {
  return ensureFolder(dirname(path))
}

/** Creates a folder and its missing parents, returning the ones it created, outermost first. */
export function ensureFolder(path: string): string[] {
  const created: string[] = []
  let folder = path

  while (statSync(folder, { throwIfNoEntry: false }) === undefined) {
    created.unshift(folder)
    folder = dirname(folder)
  }

  for (const entry of created) {
    mkdirSync(entry)
  }

  return created
}

/** Writes through a temp file in the same folder, then renames it into place. */
export async function writeAtomic(path: string, content: string, mode?: number): Promise<void> {
  const temp = tempPath(path)
  writeFileSync(temp, content, mode === undefined ? { flag: "wx" } : { flag: "wx", mode })

  try {
    await withRetries(() => renameSync(temp, path))
  } catch (error) {
    // The rename's error is the one to report, so a temp file that can't be removed either is left behind.
    await removeFile(temp).catch(() => undefined)
    throw error
  }
}

/**
 * Creates a file only if it doesn't exist: an exclusive open reserves the path, which fails if the path appeared
 * meanwhile, and the content then replaces the reservation. If that stops part-way, the file still holds the
 * reservation's text, so rollback can tell it from someone else's file.
 *
 * Don't hard-link a temp file into place instead. On Windows, once the temp name is removed, the System process can keep
 * the file open for over 20 seconds, and no rename can replace it until then.
 */
export async function createExclusive(path: string, content: string, reservation: string): Promise<void> {
  const file = openSync(path, "wx")

  try {
    writeFileSync(file, reservation)
  } catch (error) {
    // Rollback wouldn't recognize a partly written reservation, so it's removed here.
    closeSync(file)
    await removeFile(path).catch(() => undefined)
    throw error
  }

  closeSync(file)
  await writeAtomic(path, content)
}

export async function removeFile(path: string): Promise<void> {
  await withRetries(() => unlinkSync(path))
}

/** Removes folders this run created, innermost first, while they're empty. */
export function removeEmptyFolders(folders: readonly string[]): string[] {
  const removed: string[] = []

  for (const folder of [...folders].reverse()) {
    try {
      if (readdirSync(folder).length === 0) {
        rmdirSync(folder)
        removed.push(folder)
      }
    } catch {
      // Already gone, or not empty: leave it.
    }
  }

  return removed
}
