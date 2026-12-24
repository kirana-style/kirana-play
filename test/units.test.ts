import { afterEach, describe, expect, it, vi } from "vite-plus/test"

import { kiranaItems } from "../src/engine/completions.ts"
import { compareVersions } from "../src/engine/versions.ts"
import { startTypeScript } from "../src/language/client.ts"
import { createRegistry, resolvePath } from "../src/preview/modules.ts"
import { freshName, invalidName, ordered } from "../src/playground/project.ts"
import { decodeShared, encodeShared } from "../src/playground/share.ts"
import { formatBytes, layersOf } from "../src/playground/stylesheet.ts"

describe("share links", () => {
  it("round-trip a project through the fragment", () => {
    const project = {
      version: "0.3.5",
      files: [
        {
          name: "app.tsx",
          code: 'export default () => <p>é 😀 "quoted"</p>\n',
        },
        { name: "kirana.config.ts", code: "export default {}\n" },
      ],
      active: "app.tsx",
    }
    const fragment = encodeShared(project)
    expect(fragment).toMatch(/^code=[\w-]+$/)
    expect(decodeShared(`#${fragment}`)).toEqual(project)
  })

  it("ignore a fragment that is not one", () => {
    expect(decodeShared("")).toBeUndefined()
    expect(decodeShared("#section")).toBeUndefined()
    expect(decodeShared("#code=not-deflate")).toBeUndefined()
    expect(decodeShared(`#${encodeShared({ files: [] })}`)).toBeUndefined()
  })
})

describe("layersOf", () => {
  it("splits the stylesheet into its layers, past strings and nested blocks", () => {
    const css = `@layer reset, kirana;
@layer kirana.tokens {
  :root { --a: red; }
}
@layer kirana.atoms {
  .a { content: "}"; }
  @media (min-width: 40rem) { .b { padding: 1rem; } }
}
@layer kirana.atoms { .c { color: red; } }`
    const layers = layersOf(css)
    expect(layers.map((layer) => layer.name)).toEqual([
      "kirana.tokens",
      "kirana.atoms",
    ])
    expect(layers[1]!.css).toContain('content: "}"')
    expect(layers[1]!.css).toContain(".b { padding: 1rem; }")
    expect(layers[1]!.css).toContain(".c { color: red; }")
  })

  it("formats sizes", () => {
    expect(formatBytes(843)).toBe("843 B")
    expect(formatBytes(2130)).toBe("2.13 kB")
  })
})

describe("the preview's modules", () => {
  it("resolves relative imports as a bundler does", () => {
    expect(resolvePath("app.tsx", "./card")).toBe("card")
    expect(resolvePath("src/ui/button.tsx", "../tokens")).toBe("src/tokens")
  })

  it("runs each module once, with the packages it is given", () => {
    const registry = createRegistry(
      {
        "app.tsx":
          'const card = require("./ui/card"); const again = require("./ui/card.tsx"); exports.same = card === again; exports.text = card.text + require("pkg").suffix',
        "ui/card.tsx": 'exports.text = "card"',
      },
      { pkg: { suffix: "!" } }
    )
    expect(registry.require("app.tsx")).toEqual({ same: true, text: "card!" })
  })

  it("names what it cannot find", () => {
    const registry = createRegistry(
      { "app.tsx": 'require("./missing")', "b.tsx": 'require("lodash")' },
      {}
    )
    expect(() => registry.require("app.tsx")).toThrow('cannot find "./missing"')
    expect(() => registry.require("b.tsx")).toThrow('no package "lodash"')
  })
})

describe("project files", () => {
  const files = [
    { name: "kirana.config.ts", code: "" },
    { name: "app.tsx", code: "" },
    { name: "component.tsx", code: "" },
  ]

  it("keeps the configuration last", () => {
    expect(ordered(files).map((file) => file.name)).toEqual([
      "app.tsx",
      "component.tsx",
      "kirana.config.ts",
    ])
  })

  it("names new files and refuses bad names", () => {
    expect(freshName(files)).toBe("component-2.tsx")
    expect(invalidName("card.tsx", files)).toBeUndefined()
    expect(invalidName("src/tokens.ts", files)).toBeUndefined()
    expect(invalidName("app.tsx", files)).toBe("app.tsx already exists")
    expect(invalidName("app.tsx", files, "app.tsx")).toBeUndefined()
    expect(invalidName("notes.md", files)).toMatch(/ending in/)
    expect(invalidName("../x.ts", files)).toMatch(/ending in/)
  })
})

describe("compareVersions", () => {
  it("orders releases, a prerelease before its release", () => {
    expect(
      ["0.3.10", "0.3.5", "0.4.0-next.1", "0.4.0", "0.3.4"].sort(
        compareVersions
      )
    ).toEqual(["0.3.4", "0.3.5", "0.3.10", "0.4.0-next.1", "0.4.0"])
  })
})

describe("kiranaItems", () => {
  const range = {
    start: { line: 3, character: 8 },
    end: { line: 3, character: 10 },
  }
  const edit = (newText: string) => ({ textEdit: { range, newText } })

  it("keeps a token with its value, and its colour for the swatch", () => {
    const [token, length] = kiranaItems([
      {
        label: "tone.ink",
        kind: 16,
        detail: "#16181d / #f4f5f7",
        labelDetails: { description: "#16181d / #f4f5f7" },
        documentation: "#16181d",
        sortText: "000000",
        insertTextFormat: 1,
        ...edit("tone.ink"),
      },
      {
        label: "space[4]",
        kind: 12,
        detail: "1rem",
        labelDetails: { description: "1rem" },
        ...edit("space[4]"),
      },
    ])
    expect(token).toEqual({
      label: "tone.ink",
      detail: "#16181d / #f4f5f7",
      kind: 16,
      sortText: "000000",
      colour: "#16181d",
      from: range.start,
      to: range.end,
      insert: "tone.ink",
      snippet: false,
    })
    expect(length?.label).toBe("space[4]")
    expect(length?.colour).toBeUndefined()
  })

  it("leaves a property's keywords to TypeScript", () => {
    expect(
      kiranaItems([
        { label: "grid", kind: 12, detail: "display", ...edit("grid") },
        { label: "red", kind: 16, detail: "color", ...edit("red") },
      ])
    ).toEqual([])
  })

  it("keeps a condition key, and drops what names no edit", () => {
    const items = kiranaItems([
      {
        label: ":hover",
        kind: 14,
        insertTextFormat: 2,
        ...edit(":hover$1"),
      },
      { label: "orphan", kind: 14 },
      // Not a colour an element's style can be set to as it stands.
      {
        label: "tone.wash",
        kind: 16,
        labelDetails: {},
        documentation: "color-mix(in oklab, red, blue)",
        ...edit("tone.wash"),
      },
    ])
    expect(items.map((item) => item.label)).toEqual([":hover", "tone.wash"])
    expect(items[0]?.snippet).toBe(true)
    expect(items[1]?.colour).toBeUndefined()
  })
})

describe("startTypeScript", () => {
  /** The workers started, each with the kinds of message it was sent. */
  const workers: string[][] = []
  class FakeWorker {
    sent: string[] = []
    constructor() {
      workers.push(this.sent)
    }
    addEventListener() {}
    postMessage(message: { type: string }) {
      this.sent.push(message.type)
    }
  }
  afterEach(() => {
    workers.length = 0
    vi.unstubAllGlobals()
  })

  it("holds a file's errors, and its own worker, until it is released", async () => {
    vi.stubGlobal("Worker", FakeWorker)
    const typescript = startTypeScript()
    typescript.sync({ "app.tsx": "" })
    void typescript.problems("app.tsx", "")
    await Promise.resolve()
    expect(workers).toEqual([])
    typescript.release()
    await Promise.resolve()
    expect(workers).toEqual([["sync", "problems"]])
  })

  it("starts at once for a completion or a hover, and the errors follow", async () => {
    vi.stubGlobal("Worker", FakeWorker)
    const typescript = startTypeScript()
    void typescript.problems("app.tsx", "")
    void typescript.hover("app.tsx", "", 0)
    expect(workers).toEqual([["sync", "hover"]])
    await Promise.resolve()
    await Promise.resolve()
    expect(workers).toEqual([["sync", "hover", "problems"]])
  })
})
