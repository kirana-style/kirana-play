/**
 * The page's side of the TypeScript worker, and a promise per request. The
 * worker starts on the first request it may answer: a completion or a hover at
 * once, the errors of a file only once the page lets them through (`release`),
 * which it does when the engine has compiled. TypeScript and its declarations
 * are half the engine's size again, and asked for at the same time they share
 * the connection with it and hold the first compile back.
 */
import type { Files } from "@/engine/protocol.ts"

import type {
  Completions,
  Details,
  Hover,
  LanguageRequest,
  LanguageResponse,
  Problem,
} from "./protocol.ts"

type Request = LanguageRequest extends infer R
  ? R extends LanguageRequest
    ? Omit<R, "id">
    : never
  : never

export type TypeScript = {
  /** The project's files, so imports between them resolve. */
  sync: (files: Files) => void
  /** `valueStart`: where the word starts when the cursor is at a property's value. */
  completions: (
    file: string,
    code: string,
    offset: number,
    valueStart?: number
  ) => Promise<Completions>
  details: (
    file: string,
    code: string,
    offset: number,
    entry: { name: string; source?: string; data?: unknown }
  ) => Promise<Details | null>
  hover: (file: string, code: string, offset: number) => Promise<Hover | null>
  /** TypeScript's errors in a file, as the editor has it; answered after `release`. */
  problems: (file: string, code: string) => Promise<Problem[]>
  /** Lets the errors be asked for. A completion or a hover does it too. */
  release: () => void
}

export function startTypeScript(): TypeScript {
  let worker: Worker | undefined
  let files: Files = {}
  const pending = new Map<
    number,
    { resolve: (value: unknown) => void; reject: (error: Error) => void }
  >()
  let next = 0
  let release = () => {}
  const released = new Promise<void>((resolve) => {
    release = resolve
  })

  const started = () => {
    if (worker) return worker
    worker = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    })
    worker.addEventListener(
      "message",
      (event: MessageEvent<LanguageResponse>) => {
        const response = event.data
        const waiting = pending.get(response.id)
        pending.delete(response.id)
        if (!waiting) return
        if (response.ok) waiting.resolve(response.value)
        else waiting.reject(new Error(response.error))
      }
    )
    worker.addEventListener("error", (event) => {
      for (const waiting of pending.values())
        waiting.reject(
          new Error(event.message || "the TypeScript worker failed")
        )
      pending.clear()
    })
    worker.postMessage({ id: next++, type: "sync", files })
    return worker
  }

  const send = <T>(request: Request): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      // The worker starts here, so nothing is left to hold the errors for.
      release()
      const id = next++
      pending.set(id, { resolve: resolve as (value: unknown) => void, reject })
      started().postMessage({ ...request, id })
    })

  return {
    sync: (latest) => {
      files = latest
      // Before the worker exists, the files wait for its first request.
      worker?.postMessage({ id: -1, type: "sync", files })
    },
    completions: (file, code, offset, valueStart) =>
      send<Completions>({
        type: "completions",
        file,
        code,
        offset,
        valueStart,
      }),
    details: (file, code, offset, entry) =>
      send<Details | null>({ type: "details", file, code, offset, ...entry }),
    problems: (file, code) =>
      released.then(() => send<Problem[]>({ type: "problems", file, code })),
    release: () => release(),
    hover: (file, code, offset) =>
      send<Hover | null>({ type: "hover", file, code, offset }),
  }
}
