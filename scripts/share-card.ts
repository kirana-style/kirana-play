/**
 * Draws `public/share.jpg`, the card a link to the playground shows where it is shared (`og:image`):
 * its words on a white pane in front of a field, as kirana.style's and Kirana UI's cards are. Drawn by
 * a Chromium on this machine and kept in the repository, so neither a build nor CI needs one for it.
 * Run it when the words (`src/site.ts`) or the look change.
 *
 *   bun scripts/share-card.ts
 *
 * The field, the pane and the ink are read from the theme's source, whose styles exist only once the
 * app is built, so the card cannot drift from the page.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"

import { chromium } from "playwright"

import { markSvg } from "../src/playground/mark.ts"
import { CARD, SITE } from "../src/site.ts"

const root = join(import.meta.dirname, "..")
const bloom = readFileSync(join(root, "src/theme/bloom.ts"), "utf8")
const paper = readFileSync(join(root, "src/lib/kirana/paper.ts"), "utf8")

/** What a pattern finds in a theme file; the script stops when the theme is written otherwise. */
function read(source: string, pattern: RegExp): RegExpExecArray {
  const found = pattern.exec(source)
  if (!found) throw new Error(`share-card: the theme has no ${pattern}`)
  return found
}

/** The light half of a token's `light-dark()` pair. */
const light = (source: string, name: string) =>
  read(
    source,
    new RegExp(`\\b${name}:\\s*"light-dark\\((oklch\\([^)]*\\))`)
  )[1]!

/** The colourway of the stylesheet's tab: what the card's words are about. */
const ground = read(bloom, /orchid: css\(\{\s*backgroundColor: "([^"]+)"/)[1]!
const colours = [
  ...read(bloom, /const ORCHID = mesh\(([^;]*?)\n\)/)[1]!.matchAll(
    /"([^"]+)"/g
  ),
].map((match) => match[1]!)
const [, parameters, shapes] = read(
  bloom,
  /const mesh = \(([^)]*)\) =>\s*`([^`]*)`/
)
const names = [...parameters!.matchAll(/(\w+): string/g)].map((m) => m[1]!)
const mesh = shapes!.replace(
  /\$\{(\w+)\}/g,
  (_, name: string) => colours[names.indexOf(name)]!
)
const grain = read(bloom, /const GRAIN = `([^`]*)`/)[1]!

const resolve = createRequire(join(root, "package.json")).resolve
const font = (name: string) => {
  const folder = dirname(resolve(`@fontsource-variable/${name}/package.json`))
  const file = readFileSync(
    join(folder, `files/${name}-latin-wght-normal.woff2`)
  )
  return `url("data:font/woff2;base64,${file.toString("base64")}")`
}

const page = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Geist; font-weight: 100 900; src: ${font("geist")} }
@font-face { font-family: Oxanium; font-weight: 200 800; src: ${font("oxanium")} }
* { box-sizing: border-box; margin: 0 }
body { width: 1200px; height: 630px; overflow: hidden; font-family: Geist }
.field { position: relative; height: 100%; padding: 60px; isolation: isolate; overflow: hidden; background: ${ground} }
.field::before { content: ""; position: absolute; inset: -45%; z-index: -2; background-image: ${mesh}; background-repeat: no-repeat }
.field::after { content: ""; position: absolute; inset: 0; z-index: -1; background-image: ${grain}; mix-blend-mode: overlay; opacity: 0.55 }
.pane { display: flex; flex-direction: column; justify-content: space-between; height: 100%; padding: 52px 60px; border-radius: 34px; background: ${light(bloom, "fill")}; color: ${light(paper, "foreground")}; box-shadow: 0 0 0 12px oklch(1 0 0 / 0.3), 0 0 0 14px oklch(1 0 0 / 0.42), 0 50px 90px -40px oklch(0.2 0.02 270 / 0.32) }
.name { display: flex; align-items: center; gap: 14px; font: 600 36px/1 Oxanium }
.name i { font-style: normal; font-weight: 400; font-size: 0.84em; color: ${light(paper, "mutedForeground")} }
h1 { font-weight: 500; font-size: 84px; line-height: 1.04; letter-spacing: -0.045em }
h1 span { display: block; color: oklch(0.68 0.006 270) }
p { font-size: 30px; line-height: 1; letter-spacing: -0.01em; color: ${light(paper, "mutedForeground")} }
</style><div class="field"><div class="pane"><div class="name">${markSvg(44)}<span>kirana <i>play</i></span></div><h1>${CARD.words}<span>${CARD.more}</span></h1><p>${new URL(SITE).host}</p></div></div>`

const browser = await chromium.launch()
try {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await tab.setContent(page)
  await tab.evaluate(() => document.fonts.ready.then(() => undefined))
  const picture = await tab.screenshot({ type: "jpeg", quality: 86 })
  writeFileSync(join(root, "public/share.jpg"), picture)
  console.log(`public/share.jpg: ${Math.round(picture.length / 1024)} KB`)
} finally {
  await browser.close()
}
