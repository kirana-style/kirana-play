/**
 * The playground in a browser, end to end: the built Worker (`vp preview`)
 * serves the page, the engine of the version it opens with compiles the
 * starter, the CSS pane shows its layers, the sandboxed frame renders it, a
 * typo shows as a problem, a shared link opens the same project, and the
 * editor shows Kirana's summary after `sx`, TypeScript's completions and the
 * tokens a property can take.
 *
 *   vp run build && vp preview --port 8787 &
 *   bun scripts/e2e.ts                     # http://localhost:8787/
 *   bun scripts/e2e.ts --url <base>
 */
import { chromium } from "playwright"
import type { Page } from "playwright"

import { SITE } from "../src/site.ts"

const args = process.argv.slice(2)
const at = args.indexOf("--url")
const base = at < 0 ? "http://localhost:8787/" : args[at + 1]!

const failures: string[] = []
function check(what: string, ok: boolean, detail = "") {
  console.log(
    `${ok ? "ok  " : "FAIL"} ${what}${ok || !detail ? "" : `: ${detail}`}`
  )
  if (!ok) failures.push(what)
}

/** Waits until the engine has compiled or failed, and returns what the status says. */
/**
 * Resolves once the page paints again: two frames under 100 ms apart. A
 * freshly launched headless Chromium can stop painting its first page for over
 * a minute (seen on WSL, blank pages included), and Playwright clicks only an
 * element it has seen in two frames.
 */
async function painting(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let last = performance.now()
        const tick = (now: number) => {
          if (now !== last && now - last < 100) resolve()
          else {
            last = now
            requestAnimationFrame(tick)
          }
        }
        requestAnimationFrame(tick)
      })
  )
}

async function settled(page: Page): Promise<{ state: string; text: string }> {
  const status = page.locator(
    '[role="status"][data-state="done"], [role="status"][data-state="failed"]'
  )
  await status.waitFor({ timeout: 90_000 })
  await painting(page)
  return {
    state: (await status.getAttribute("data-state")) ?? "",
    text: (await status.textContent()) ?? "",
  }
}

const browser = await chromium.launch({
  args: process.env.CI ? ["--no-sandbox"] : [],
})
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  })
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: base,
  })
  const page = await context.newPage()
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))

  const response = await page.goto(base)
  check(
    "the page is cross-origin isolated",
    response?.headers()["cross-origin-embedder-policy"] === "require-corp" &&
      (await page.evaluate(() => crossOriginIsolated))
  )
  const named = await page.evaluate(() => [
    document.querySelectorAll('link[rel="canonical"]').length,
    document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    document
      .querySelector('meta[property="og:image"]')
      ?.getAttribute("content"),
  ])
  check(
    "the page names its one address and its card",
    JSON.stringify(named) ===
      JSON.stringify([1, `${SITE}/`, `${SITE}/share.jpg`]),
    JSON.stringify(named)
  )
  // What the Worker answers itself is told apart by host; a file is, by `public/_headers`.
  const answered = await page.request.get(
    new URL("/engine/versions", base).href
  )
  check(
    "no address but the site's own is for search engines",
    (answered.headers()["x-robots-tag"] === "noindex") !==
      (new URL(base).host === new URL(SITE).host)
  )
  // A build's own files are named after their content and kept; the page is asked for again. A
  // development server has no such files, so there is nothing to check there.
  const fingerprinted = await page.evaluate(() =>
    [...document.scripts]
      .map((script) => script.src)
      .find((src) => src !== "" && new URL(src).pathname.startsWith("/assets/"))
  )
  if (fingerprinted) {
    const kept =
      (await page.request.get(fingerprinted)).headers()["cache-control"] ?? ""
    check(
      "a fingerprinted file is kept for a year",
      kept.includes("max-age=31536000") && kept.includes("immutable"),
      kept
    )
    // Cloudflare's header for a file `public/_headers` gives no other. What the Worker draws itself
    // has none. An ETag would not tell them apart: the site's own domain serves the page without one.
    const asked = response?.headers()["cache-control"] ?? ""
    check(
      "the page is a file, asked for again at each visit",
      asked.includes("max-age=0") && asked.includes("must-revalidate"),
      asked || "no cache-control"
    )
  }
  const status = await settled(page)
  check("the engine compiles the starter", status.state === "done", status.text)
  // Nothing after this can pass without an engine: stop with the reason.
  if (status.state !== "done")
    throw new Error(`the engine did not compile: ${status.text}`)

  const frame = page
    .frames()
    .find((candidate) => candidate !== page.mainFrame())
  await page.waitForTimeout(1000)
  const text = (await frame?.evaluate(() => document.body.innerText)) ?? ""
  check(
    "the frame renders it",
    text.includes("Write a style.") && text.includes("Read its CSS."),
    text.slice(0, 120)
  )
  const tokenized = await frame?.evaluate(
    () => getComputedStyle(document.querySelector("article")!).borderRadius
  )
  check(
    "the stylesheet reaches the frame",
    // The card's corners, `radius.card` from tokens.ts.
    tokenized === "20px",
    String(tokenized)
  )

  // Kirana's language server: the summary after `sx={…}` in the editor.
  const hints = await page.locator(".cm-kirana-hint").allInnerTexts()
  check(
    "Kirana's summary follows sx",
    hints.some((hint) => hint.includes("grid")),
    hints.slice(0, 3).join(" / ")
  )

  // Kirana's style card on hover, as VS Code shows it: the box model drawn.
  const title = await page.evaluate(() => {
    const root = document.querySelector('[aria-label="app.tsx source"]')!
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement!.closest(".cm-kirana-hint, .cm-kirana-lens"))
        continue
      const found = node.textContent!.indexOf("title")
      if (found < 0) continue
      const range = document.createRange()
      range.setStart(node, found)
      range.setEnd(node, found + 5)
      const { x, y, height } = range.getBoundingClientRect()
      return { x, y: y + height / 2 }
    }
    return null
  })
  if (title) {
    await page.mouse.move(title.x + 2, title.y)
    await page.mouse.move(title.x + 6, title.y, { steps: 3 })
  }
  const card = page.locator(".cm-kirana-hover")
  await card
    .first()
    .waitFor({ timeout: 10_000 })
    .catch(() => undefined)
  const drawn = await card.locator('img[alt="style"]').count()
  check(
    "the style card draws the box model",
    drawn > 0,
    (await card.allInnerTexts()).join(" ").slice(0, 160)
  )
  await page.mouse.move(0, 0)
  await card
    .first()
    .waitFor({ state: "detached", timeout: 5_000 })
    .catch(() => undefined)

  // Over the summary after `sx`, the card of the element it describes.
  const hint = await page
    .locator('[aria-label="app.tsx source"] .cm-kirana-hint')
    .first()
    .boundingBox()
  if (hint) {
    await page.mouse.move(hint.x + 8, hint.y + hint.height / 2)
    await page.mouse.move(hint.x + 16, hint.y + hint.height / 2, { steps: 3 })
  }
  await card
    .first()
    .waitFor({ timeout: 10_000 })
    .catch(() => undefined)
  check(
    "the summary shows its element's card",
    (await card.locator('img[alt="style"]').count()) > 0,
    (await card.allInnerTexts()).join(" ").slice(0, 160)
  )
  await page.mouse.move(0, 0)

  await page.getByRole("tab", { name: "CSS" }).click()
  const css = await page.locator('[aria-label="Compiled CSS"]').innerText()
  check(
    "the CSS pane shows the layers",
    css.includes("@layer kirana.atoms"),
    css.slice(0, 120)
  )
  // As a production build ships it: dense names, so the size line shrinks,
  // and the Compiled tab's module names the classes the stylesheet defines.
  const size = page.locator("span", { hasText: /gzip$/ }).first()
  const full = await size.innerText()
  const production = page.getByRole("button", { name: "Production" })
  await production.click()
  const small = await size.innerText()
  const shippedCss = await page
    .locator('[aria-label="Compiled CSS"]')
    .innerText()
  const bytes = (line: string) =>
    Number(/^([\d.]+) k?B/.exec(line)?.[1] ?? NaN) *
    (/^[\d.]+ kB/.test(line) ? 1000 : 1)
  check(
    "the production stylesheet is smaller",
    bytes(small) < bytes(full),
    `${full} → ${small}`
  )
  await page.getByRole("tab", { name: "Compiled" }).click()
  const shippedModule = await page
    .locator('[aria-label$=" compiled"]')
    .innerText()
  const dense = /className[=:]\s*"([\w-]+)/.exec(shippedModule)?.[1] ?? ""
  check(
    "a production module names the production stylesheet's classes",
    dense !== "" && shippedCss.includes(`.${dense}`),
    dense || shippedModule.slice(0, 160)
  )
  await production.click()
  await page.getByRole("tab", { name: "Preview" }).click()
  await page.getByRole("tab", { name: /card\.tsx/ }).click()
  await page.locator('[aria-label="card.tsx source"]').click()
  await page.keyboard.press("Control+End")
  await page.keyboard.type('\nexport const broken = css({ padding: "red" })\n')
  await page
    .waitForFunction(
      () =>
        /1 error/.test(
          document.querySelector('section[aria-label="Problems"]')
            ?.textContent ?? ""
        ),
      undefined,
      { timeout: 10_000 }
    )
    .catch(() => undefined)
  const problems =
    (await page.locator('section[aria-label="Problems"]').innerText()) ?? ""
  check(
    "a typo is a problem",
    problems.includes("KRN1202"),
    problems.slice(0, 160)
  )

  // A misspelt property comes with the language server's quick fix, which
  // writes the name its help offers.
  await page.keyboard.type('export const misspelt = css({ colr: "red" })\n')
  await page
    .waitForFunction(
      () =>
        /KRN1201/.test(
          document.querySelector('section[aria-label="Problems"]')
            ?.textContent ?? ""
        ),
      undefined,
      { timeout: 10_000 }
    )
    .catch(() => undefined)
  // The editor's list of its diagnostics (Ctrl+Shift+M), where each one's
  // fixes are buttons: a hover would race TypeScript's own card.
  await page.keyboard.press("Control+Shift+M")
  const action = page.locator(".cm-diagnosticAction", {
    hasText: "Change to color",
  })
  const hasFix = await action
    .waitFor({ timeout: 10_000 })
    .then(() => true)
    .catch(() => false)
  if (hasFix) await action.click()
  await page
    .locator(".cm-panel-lint ul")
    .first()
    .press("Escape", { timeout: 5_000 })
    .catch(() => undefined)
  const fixed = await page.locator('[aria-label="card.tsx source"]').innerText()
  check(
    "a misspelt property has its quick fix",
    hasFix && fixed.includes('misspelt = css({ color: "red" })'),
    hasFix ? "the fix did not apply" : "no fix offered"
  )

  await page.getByRole("button", { name: "Share" }).click()
  await page.waitForTimeout(300)
  const link = page.url()
  const second = await context.newPage()
  await second.goto(link)
  await settled(second)
  // CodeMirror draws only the lines in view: go to the end, where the typo is.
  const source = second.locator('[aria-label="card.tsx source"]')
  await source.click()
  await second.keyboard.press("Control+End")
  const restored = await source.innerText()
  check("a shared link opens the same project", restored.includes("broken"))

  // The browser caches the engine's files for good, so ask the Worker directly,
  // twice: the second answer comes from its cache.
  const version = (
    await page.getByRole("combobox", { name: "Kirana version" }).innerText()
  ).replace(/^v/, "")
  const answers: string[] = []
  for (const path of [`engine/${version}/runtime.js`, "engine/versions"])
    for (let time = 0; time < 2; time++) {
      const answer = await context.request.get(new URL(path, base).href)
      answers.push(`${path} ${answer.status()}`)
    }
  check(
    "the engine route answers from its cache",
    answers.every((answer) => answer.endsWith(" 200")),
    answers.join(", ")
  )
  const listed = (await (
    await context.request.get(new URL("engine/versions", base).href)
  ).json()) as { versions: string[] }
  check(
    "the version list holds only engines",
    listed.versions.includes(version) && !listed.versions.includes("0.0.0"),
    listed.versions.join(", ")
  )

  // TypeScript in the editor: the starter's tokens complete after a dot.
  await page.getByRole("tab", { name: /app\.tsx/ }).click()
  await page.locator('[aria-label="app.tsx source"]').click()
  await page.keyboard.press("Control+End")
  await page.keyboard.type("\nconst probe = tone.")
  const completions = page.locator(".cm-tooltip-autocomplete li")
  await completions
    .first()
    .waitFor({ timeout: 60_000 })
    .catch(() => undefined)
  const offered = await completions.allInnerTexts()
  check(
    "TypeScript completes a token",
    offered.some((label) => label.includes("quiet")),
    offered.slice(0, 8).join(", ")
  )
  await page.keyboard.press("Escape")

  // At a property's value with no quote yet, the property's values come
  // first, quoted.
  await page.keyboard.type("quiet")
  await page.keyboard.press("Escape")
  await page.keyboard.type("\nconst value = css({ display: g")
  await completions
    .first()
    .waitFor({ timeout: 30_000 })
    .catch(() => undefined)
  const values = await completions.allInnerTexts()
  check(
    "a value offers the property's values",
    values[0]?.includes('"grid"') ?? false,
    values.slice(0, 5).join(", ")
  )
  await page.keyboard.press("Escape")

  // Kirana's own rows in that list: the tokens the property can take, each
  // with its value and, for a colour, its swatch (0.4.10 and later).
  await page.keyboard.press("Backspace")
  await page.keyboard.type('"grid" })\nconst tint = css({ color: ')
  await page.keyboard.press("Control+Space")
  const token = completions.filter({ hasText: "tone.ink" })
  await token
    .first()
    .waitFor({ timeout: 30_000 })
    .catch(() => undefined)
  const row = (await token.allInnerTexts())[0] ?? ""
  check(
    "a colour offers the tokens it can take, with their values",
    row.includes("oklch(") &&
      (await token.locator(".cm-kirana-swatch").count()) > 0 &&
      ((await completions.allInnerTexts())[0]?.includes("tone.") ?? false),
    row || (await completions.allInnerTexts()).slice(0, 5).join(", ")
  )
  await page.keyboard.press("Escape")

  check("no page errors", errors.length === 0, errors.join("; "))

  // The order the page asks for its parts in, with two of them held back. The
  // engine starts with the page: while the playground's own code is held for a
  // second, the engine is already asked for. And TypeScript, half the engine's
  // size again, waits for the engine's first answer: while the engine is held
  // for two seconds, nothing of TypeScript's is asked for.
  const slow = await browser.newContext()
  const third = await slow.newPage()
  const paths: string[] = []
  third.on("request", (request) => paths.push(new URL(request.url()).pathname))
  const hold = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  let beforeCode: string[] | undefined
  let beforeEngine: string[] | undefined
  await third.route("**/assets/playground-*.js", async (route) => {
    await hold(1_000)
    beforeCode ??= [...paths]
    await route.continue()
  })
  await third.route("**/*.wasm", async (route) => {
    await hold(2_000)
    beforeEngine ??= [...paths]
    await route.continue()
  })
  await third.goto(base)
  await settled(third)
  check(
    "the engine is asked for while the playground's code is on its way",
    beforeCode?.some((path) => path.startsWith("/engine/")) ?? false,
    beforeCode ? "no engine file yet" : "the playground's code was never held"
  )
  const declarations = (beforeEngine ?? []).filter((path) =>
    /\/lib\.[\w.]+\.d-[\w-]+\.js$/.test(path)
  )
  check(
    "TypeScript waits for the engine's first answer",
    beforeEngine !== undefined && declarations.length === 0,
    beforeEngine
      ? declarations.slice(0, 3).join(", ")
      : "the engine was never held"
  )
  await slow.close()
} finally {
  await browser.close()
}
if (failures.length) {
  console.error(`${failures.length} check(s) failed`)
  process.exit(1)
}
