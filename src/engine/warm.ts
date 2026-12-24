/**
 * The engine of the version the page opens with, started as soon as the page's
 * first script runs. Its files and its start then overlap the playground's own
 * code, which is asked for only once the page is drawn, and the first compile
 * waits for whichever of the two ends last, not for one after the other.
 *
 * A shared link names its version inside its compressed fragment, which the
 * playground reads: no engine is started for it here, so a link to another
 * version never pays for this one.
 */
import { startEngine } from "./client.ts"
import type { Engine } from "./client.ts"
import { DEFAULT_VERSION } from "./version.ts"

let warm: Engine | undefined =
  typeof Worker === "undefined" || location.hash.startsWith("#code=")
    ? undefined
    : startEngine(DEFAULT_VERSION)
// Whoever takes the engine hears of a failed start; until then it is no unhandled rejection.
warm?.ready.catch(() => undefined)

/** The engine for `version`: the one started with the page when it is that version, else a new one. */
export function engineFor(version: string): Engine {
  const started = warm
  warm = undefined
  if (started?.version === version) return started
  started?.dispose()
  return startEngine(version)
}
