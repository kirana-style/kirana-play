/**
 * The examples the footer offers: a multi-file starter, then one project per
 * thing Kirana does well (recipes, merging and container queries, relations,
 * themes and modes, motion). They wear the sites' design, Bloom: a white page
 * and ink, colour only inside a field of several colours, what matters on a
 * white pane rimmed in glass, Geist for text and JetBrains Mono for code (the
 * preview frame loads both), real content only. Each reads in light and dark,
 * since every colour on the page is a pair; a field is the same in both.
 */
import type { Shared } from "./share.ts"

export type Example = {
  id: string
  title: string
  description: string
  files: Shared["files"]
}

const CONFIG = `import { defineConfig } from "@kirana-style/core/config"

// The project's configuration: prefix, layers, targets, conditions.
// Kirana Play evaluates it and hands the engine the result.
export default defineConfig({
  layers: { before: ["reset"] },
})
`

const STARTER_TOKENS = `import { defineTokens } from "@kirana-style/core"

// The page's colours: a white page and ink, with colour only in a field.
// Variable tokens are custom properties in the CSS; a { light, dark } leaf is
// one light-dark() value, so switching the scheme needs nothing else.
export const tone = defineTokens(
  "tone",
  {
    paper: { light: "oklch(0.995 0.001 270)", dark: "oklch(0.155 0.004 270)" },
    mist: { light: "oklch(0.965 0.002 270)", dark: "oklch(0.2 0.005 270)" },
    ink: { light: "oklch(0.19 0.006 270)", dark: "oklch(0.96 0.002 270)" },
    quiet: { light: "oklch(0.47 0.006 270)", dark: "oklch(0.72 0.006 270)" },
    line: { light: "oklch(0.19 0.006 270 / 0.09)", dark: "oklch(1 0 0 / 0.1)" },
    // The one colour outside a field: a link, a focus ring.
    blue: { light: "oklch(0.52 0.21 268)", dark: "oklch(0.76 0.13 266)" },
  },
  { variable: true }
)

// Inline tokens: their values are written into each rule.
export const font = defineTokens("font", {
  sans: '"Geist Variable", ui-sans-serif, system-ui, sans-serif',
  mono: '"JetBrains Mono Variable", ui-monospace, monospace',
})

export const space = defineTokens("space", {
  xs: "0.25rem",
  sm: "0.5rem",
  md: "0.75rem",
  lg: "1rem",
  xl: "1.5rem",
  xxl: "2.5rem",
})

// Keys 10px, panes 14px, cards 20px.
export const radius = defineTokens("radius", {
  key: "0.625rem",
  pane: "0.875rem",
  card: "1.25rem",
})
`

const STARTER_FIELD = `import { css, keyframes, media } from "@kirana-style/core"

// A field: five soft shapes of colour over a ground, turned a little and
// slowly, with film grain over them. All CSS, so nothing is fetched.
const turn = keyframes({
  from: { rotate: "-4deg", scale: "1" },
  to: { rotate: "6deg", scale: "1.08" },
})

// Motion stops for people who ask for less of it.
const calm = media("(prefers-reduced-motion: reduce)")

// One noise tile, as SVG.
const grain =
  "url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27220%27%20height=%27220%27%3E%3Cfilter%20id=%27n%27%3E%3CfeTurbulence%20type=%27fractalNoise%27%20baseFrequency=%270.8%27%20numOctaves=%273%27%20stitchTiles=%27stitch%27/%3E%3CfeColorMatrix%20values=%270%200%200%200%200.5%200%200%200%200%200.5%200%200%200%200%200.5%200%200%200%201.1%200%27/%3E%3C/filter%3E%3Crect%20width=%27220%27%20height=%27220%27%20filter=%27url%28%23n%29%27/%3E%3C/svg%3E)"

export const field = {
  base: css({
    position: "relative",
    isolation: "isolate",
    overflow: "hidden",
    // The colours: a layer larger than the field and turned, so no shape ends at an edge.
    "::before": {
      content: "''",
      position: "absolute",
      inset: "-45%",
      zIndex: -2,
      pointerEvents: "none",
      backgroundRepeat: "no-repeat",
      animationName: { base: turn, [calm]: "none" },
      animationDuration: "26s",
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
      animationDirection: "alternate",
    },
    "::after": {
      content: "''",
      position: "absolute",
      inset: 0,
      zIndex: -1,
      pointerEvents: "none",
      backgroundImage: grain,
      mixBlendMode: "overlay",
      opacity: 0.55,
    },
  }),
  // Deep blue through cyan to fog.
  azure: css({
    backgroundColor: "oklch(0.5 0.2 262)",
    "::before": {
      backgroundImage:
        "radial-gradient(ellipse 30% 22% at 34% 34%, oklch(0.72 0.16 240) 0, transparent 100%), radial-gradient(ellipse 26% 34% at 68% 36%, oklch(0.38 0.2 268) 0, transparent 100%), radial-gradient(ellipse 40% 20% at 56% 66%, oklch(0.86 0.08 225) 0, transparent 100%), radial-gradient(ellipse 22% 26% at 30% 70%, oklch(0.6 0.2 255) 0, transparent 100%)",
    },
  }),
  // Coral and peach with a corner of blue.
  ember: css({
    backgroundColor: "oklch(0.74 0.16 45)",
    "::before": {
      backgroundImage:
        "radial-gradient(ellipse 30% 22% at 34% 34%, oklch(0.9 0.09 70) 0, transparent 100%), radial-gradient(ellipse 26% 34% at 68% 36%, oklch(0.68 0.21 32) 0, transparent 100%), radial-gradient(ellipse 40% 20% at 56% 66%, oklch(0.83 0.13 55) 0, transparent 100%), radial-gradient(ellipse 22% 26% at 30% 70%, oklch(0.7 0.12 235) 0, transparent 100%)",
    },
  }),
}
`

const STARTER_BUTTON = `import { recipe } from "@kirana-style/core"

import { font, radius, space, tone } from "./tokens"

// A recipe: the variants a caller picks by name. A call with static options
// compiles to a constant class string; no recipe table ships.
export const button = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: space.sm,
    height: "2.5rem",
    // A finger needs 44px; a mouse does not.
    minHeight: { "@media (pointer: coarse)": "2.75rem" },
    paddingInline: space.lg,
    borderRadius: radius.key,
    borderWidth: "1px",
    borderStyle: "solid",
    fontFamily: font.sans,
    fontSize: "0.875rem",
    fontWeight: 500,
    textDecorationLine: "none",
    transitionProperty: "background-color, border-color, translate",
    transitionDuration: "150ms",
    translate: { base: "0 0", ":active": "0 1px" },
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: tone.blue,
  },
  variants: {
    tone: {
      // Ink on white by day, white on ink by night: the tokens swap with the scheme.
      solid: {
        borderColor: "transparent",
        backgroundColor: tone.ink,
        color: tone.paper,
        opacity: { base: 1, ":hover": 0.86 },
      },
      quiet: {
        borderColor: tone.line,
        backgroundColor: { base: tone.paper, ":hover": tone.mist },
        color: tone.ink,
      },
    },
  },
  defaultVariants: { tone: "solid" },
})
`

const STARTER_CARD = `import type { ReactNode } from "react"
import { css } from "@kirana-style/core"

import { field } from "./field"
import { font, radius, space, tone } from "./tokens"

// A card in the sites' design: a field across its top, run down into the
// card's white, and the words on the white.
export function Card({ label, children }: { label: string; children: ReactNode }) {
  return (
    <article sx={styles.card}>
      <div sx={[field.base, field.azure, styles.band]}>
        <span sx={styles.label}>{label}</span>
      </div>
      <div sx={styles.body}>{children}</div>
    </article>
  )
}

const styles = {
  card: css({
    display: "grid",
    width: "min(100%, 38rem)",
    overflow: "hidden",
    borderRadius: radius.card,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: tone.line,
    backgroundColor: tone.paper,
    color: tone.ink,
    fontFamily: font.sans,
  }),
  band: css({
    display: "flex",
    alignItems: "start",
    height: "8rem",
    padding: space.lg,
    // The field fades into the card's white rather than ending at a line.
    maskImage: "linear-gradient(to bottom, black 45%, transparent)",
  }),
  label: css({
    paddingBlock: space.xs,
    paddingInline: space.sm,
    borderRadius: "999px",
    backgroundColor: "oklch(1 0 0 / 0.85)",
    color: "oklch(0.19 0.006 270)",
    fontFamily: font.mono,
    fontSize: "0.6875rem",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  }),
  body: css({
    // Above the field's fade, so the words stand on white.
    position: "relative",
    display: "grid",
    gap: space.xl,
    marginBlockStart: "-1.5rem",
    padding: { base: space.xl, "@media (min-width: 40rem)": space.xxl },
    paddingBlockStart: 0,
  }),
}
`

const STARTER_APP = `import { counterStyle, css } from "@kirana-style/core"

import { button } from "./button"
import { Card } from "./card"
import { font, space, tone } from "./tokens"

// The list's markers, a counter style of the project's own: decimal, padded
// to two digits, 01, 02, 03.
const step = counterStyle({
  system: "extends decimal",
  pad: '2 "0"',
  suffix: '"  "',
})

// What this project is made of: each file, and what it holds.
const files = [
  { name: "app.tsx", holds: "This page: the headline, the list and the two links." },
  { name: "card.tsx", holds: "The card: a field run down into white." },
  { name: "field.ts", holds: "The field: colours, grain and a slow turn, calmer on request." },
  { name: "button.tsx", holds: "A recipe with two tones, compiled to two class strings." },
  { name: "tokens.ts", holds: "The page's colours, type, spacing and radii, typed." },
]

export default function App() {
  return (
    <Card label="Starter">
      <div sx={styles.intro}>
        <h1 sx={styles.title}>
          Write a style.
          <span sx={styles.second}>Read its CSS.</span>
        </h1>
        <p sx={styles.lede}>
          Change any value in these files and the preview follows. The CSS tab shows every rule
          Kirana writes for them, layer by layer.
        </p>
      </div>
      <ol sx={styles.files}>
        {files.map((file) => (
          <li key={file.name} sx={styles.file}>
            <span sx={styles.name}>{file.name}</span>
            <span sx={styles.holds}>{file.holds}</span>
          </li>
        ))}
      </ol>
      <div sx={styles.actions}>
        <a href="https://kirana.style/docs" target="_blank" rel="noreferrer" sx={button()}>
          Read the docs
        </a>
        <a href="https://github.com/kirana-style/kirana" target="_blank" rel="noreferrer" sx={button({ tone: "quiet" })}>
          Source on GitHub
        </a>
      </div>
    </Card>
  )
}

const styles = {
  intro: css({ display: "grid", gap: space.md }),
  title: css({
    display: "grid",
    margin: 0,
    fontSize: { base: "2rem", "@media (min-width: 40rem)": "2.5rem" },
    fontWeight: 500,
    lineHeight: 1.08,
    letterSpacing: "-0.035em",
    textWrap: "balance",
  }),
  // The second sentence in grey, on its own line.
  second: css({ color: tone.quiet }),
  lede: css({ margin: 0, maxWidth: "32rem", fontSize: "1rem", lineHeight: 1.6, color: tone.quiet, textWrap: "pretty" }),
  files: css({ display: "grid", margin: 0, paddingInlineStart: "2.25rem", listStyleType: step }),
  file: css({
    paddingBlock: space.md,
    borderTopWidth: "1px",
    borderTopStyle: "solid",
    borderTopColor: tone.line,
    "::marker": { color: tone.quiet, fontFamily: font.mono, fontSize: "0.75rem" },
  }),
  name: css({ display: "block", fontFamily: font.mono, fontSize: "0.8125rem", fontWeight: 500 }),
  holds: css({ display: "block", marginBlockStart: space.xs, fontSize: "0.875rem", lineHeight: 1.55, color: tone.quiet }),
  actions: css({ display: "flex", flexWrap: "wrap", gap: space.md }),
}
`

const BUTTONS = `import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import { css, keyframes, media, recipe } from "@kirana-style/core"

// The page's colours: every one a pair, by day and by night.
const ink = "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))"
const paper = "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))"
const mist = "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))"
const quiet = "light-dark(oklch(0.47 0.006 270), oklch(0.72 0.006 270))"
const line = "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))"
const blue = "light-dark(oklch(0.52 0.21 268), oklch(0.76 0.13 266))"
// Red, kept for the one action that cannot be undone.
const red = "light-dark(oklch(0.55 0.2 25), oklch(0.72 0.16 25))"
const mono = '"JetBrains Mono Variable", ui-monospace, monospace'
const calm = media("(prefers-reduced-motion: reduce)")

const spin = keyframes({ to: { rotate: "1turn" } })

// One recipe, three groups of options and one combination of two. Every call
// below has static options, so each compiles to a constant class string.
const button = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    // A finger needs 44px; a mouse does not.
    minHeight: { "@media (pointer: coarse)": "2.75rem" },
    borderRadius: "0.625rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "transparent",
    fontFamily: "inherit",
    fontWeight: 500,
    lineHeight: 1,
    cursor: { base: "pointer", ":disabled": "default" },
    transitionProperty: "background-color, border-color, color, translate",
    transitionDuration: "150ms",
    translate: { base: "0 0", ":active:not(:disabled)": "0 1px" },
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: blue,
  },
  variants: {
    tone: {
      solid: { backgroundColor: ink, color: paper, opacity: { base: 1, ":hover:not(:disabled)": 0.86 } },
      quiet: { backgroundColor: { base: mist, ":hover:not(:disabled)": line }, color: ink },
      outline: {
        borderColor: { base: line, ":hover:not(:disabled)": quiet },
        backgroundColor: paper,
        color: ink,
      },
      danger: {
        borderColor: red,
        backgroundColor: { base: "transparent", ":hover:not(:disabled)": red },
        color: { base: red, ":hover:not(:disabled)": paper },
      },
    },
    size: {
      sm: { height: "2rem", paddingInline: "0.75rem", fontSize: "0.8125rem" },
      md: { height: "2.5rem", paddingInline: "1rem", fontSize: "0.875rem" },
      lg: { height: "3rem", paddingInline: "1.375rem", fontSize: "0.9375rem" },
    },
    busy: {
      true: { cursor: "progress" },
    },
  },
  // A combination: a busy solid button dims, the others keep their colour.
  compoundVariants: [{ tone: "solid", busy: true, css: { opacity: 0.7 } }],
  defaultVariants: { tone: "solid", size: "md" },
})

export default function Toolbar() {
  const [state, setState] = useState<"draft" | "publishing" | "published">("draft")
  useEffect(() => {
    if (state !== "publishing") return
    const timer = setTimeout(() => setState("published"), 1400)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <section sx={styles.field}>
      <div sx={styles.pane}>
        <Group label="Tone">
          <button sx={button()}>Publish</button>
          <button sx={button({ tone: "quiet" })}>Save draft</button>
          <button sx={button({ tone: "outline" })}>Preview</button>
          <button sx={button({ tone: "danger" })}>Delete post</button>
        </Group>
        <Group label="Size">
          <button sx={button({ size: "sm" })}>Publish</button>
          <button sx={button()}>Publish</button>
          <button sx={button({ size: "lg" })}>Publish</button>
        </Group>
        <Group label="Busy">
          <button
            disabled={state === "publishing"}
            onClick={() => setState(state === "published" ? "draft" : "publishing")}
            sx={state === "publishing" ? button({ busy: true }) : button()}
          >
            {state === "publishing" && <span aria-hidden="true" sx={styles.spinner} />}
            {state === "draft" ? "Publish" : state === "publishing" ? "Publishing" : "Unpublish"}
          </button>
          <span role="status" sx={styles.status}>
            {state === "published" ? "Published. Press again to take it down." : "Press Publish to see the busy variant."}
          </span>
        </Group>
      </div>
    </section>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div sx={styles.group}>
      <span sx={styles.label}>{label}</span>
      <div sx={styles.row}>{children}</div>
    </div>
  )
}

const styles = {
  // A field, azure: deep blue through cyan to fog, the same by day and by night.
  field: css({
    display: "grid",
    width: "min(100%, 40rem)",
    padding: { base: "1.25rem", "@media (min-width: 40rem)": "2.5rem" },
    borderRadius: "1.25rem",
    backgroundColor: "oklch(0.5 0.2 262)",
    backgroundImage:
      "radial-gradient(ellipse 50% 40% at 20% 20%, oklch(0.72 0.16 240) 0, transparent 100%), radial-gradient(ellipse 40% 50% at 85% 30%, oklch(0.38 0.2 268) 0, transparent 100%), radial-gradient(ellipse 60% 30% at 60% 95%, oklch(0.86 0.08 225) 0, transparent 100%)",
  }),
  // A pane: white, with six pixels of glass round it.
  pane: css({
    display: "grid",
    gap: "1.75rem",
    padding: { base: "1.25rem", "@media (min-width: 40rem)": "1.75rem" },
    borderRadius: "0.875rem",
    backgroundColor: paper,
    boxShadow: "0 0 0 6px oklch(1 0 0 / 0.3), 0 0 0 7px oklch(1 0 0 / 0.42), 0 34px 56px -28px oklch(0.2 0.02 270 / 0.32)",
    color: ink,
  }),
  group: css({ display: "grid", gap: "0.75rem" }),
  label: css({ fontFamily: mono, fontSize: "0.6875rem", letterSpacing: "0.06em", textTransform: "uppercase", color: quiet }),
  row: css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.625rem" }),
  status: css({ fontSize: "0.8125rem", color: quiet }),
  spinner: css({
    width: "0.875rem",
    height: "0.875rem",
    borderRadius: "999px",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: "currentColor",
    borderInlineEndColor: "transparent",
    animationName: spin,
    animationDuration: { base: "700ms", [calm]: "2.4s" },
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
  }),
}
`

const BUNDLERS = `import { useState } from "react"
import { container, css } from "@kirana-style/core"

// Kirana's bundler packages, as its docs list them.
const bundlers = [
  { name: "Vite 8", package: "@kirana-style/vite", note: "With hot updates" },
  { name: "Rolldown", package: "@kirana-style/rolldown", note: "Builds" },
  { name: "webpack 5", package: "@kirana-style/webpack", note: "With dev-server updates" },
  { name: "Rspack, Rsbuild", package: "@kirana-style/rspack", note: "With dev-server updates" },
  { name: "Bun", package: "@kirana-style/bun", note: "Builds and dev server" },
  { name: "esbuild", package: "@kirana-style/esbuild", note: "Builds" },
]

// The grid answers the width it is given, not the window's: a container query.
const roomy = container("(width >= 40rem)")

export default function Bundlers() {
  const [chosen, setChosen] = useState(bundlers[0]!)
  return (
    <section sx={styles.page}>
      <h2 sx={styles.title}>
        Pick your bundler.
        <span sx={styles.second}>Install two packages.</span>
      </h2>
      <div sx={styles.room}>
        <div role="radiogroup" aria-label="Bundler" sx={styles.grid}>
          {bundlers.map((bundler) => {
            const selected = bundler === chosen
            return (
              // The chosen option is the same handle and one more: the later
              // handle wins entry by entry, its hover included.
              <button
                key={bundler.package}
                role="radio"
                aria-checked={selected}
                onClick={() => setChosen(bundler)}
                sx={[styles.option, selected && styles.selected]}
              >
                <span sx={[styles.face, selected && styles.chosenFace]}>
                  <span sx={styles.name}>{bundler.name}</span>
                  <span sx={styles.package}>{bundler.package}</span>
                  <span sx={styles.note}>{bundler.note}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <figure sx={styles.field}>
        <div sx={styles.pane}>
          <figcaption sx={styles.caption}>Install</figcaption>
          <code sx={styles.command}><span sx={styles.prompt}>$</span> npm install @kirana-style/core</code>
          <code sx={styles.command}><span sx={styles.prompt}>$</span> npm install -D {chosen.package}</code>
        </div>
      </figure>
    </section>
  )
}

const ink = "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))"
const paper = "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))"
const mist = "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))"
const quiet = "light-dark(oklch(0.47 0.006 270), oklch(0.72 0.006 270))"
const line = "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))"
const blue = "light-dark(oklch(0.52 0.21 268), oklch(0.76 0.13 266))"
const mono = '"JetBrains Mono Variable", ui-monospace, monospace'

const styles = {
  page: css({ display: "grid", gap: "1.5rem", width: "min(100%, 46rem)", color: ink }),
  title: css({
    display: "grid",
    margin: 0,
    fontSize: { base: "1.75rem", "@media (min-width: 40rem)": "2.25rem" },
    fontWeight: 500,
    lineHeight: 1.1,
    letterSpacing: "-0.035em",
  }),
  second: css({ color: quiet }),
  // The element whose width the grid reads.
  room: css({ containerType: "inline-size" }),
  grid: css({
    display: "grid",
    gridTemplateColumns: { base: "repeat(2, minmax(0, 1fr))", [roomy]: "repeat(3, minmax(0, 1fr))" },
    gap: "0.625rem",
  }),
  option: css({
    display: "grid",
    // Room for the field round the chosen option's face.
    padding: "0.3125rem",
    borderRadius: "0.875rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: line, ":hover": quiet },
    backgroundColor: { base: paper, ":hover": mist },
    color: "inherit",
    fontFamily: "inherit",
    textAlign: "start",
    cursor: "pointer",
    translate: { base: "0 0", ":hover": "0 -2px" },
    transitionProperty: "border-color, background-color, translate",
    transitionDuration: "150ms",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: blue,
  }),
  // The chosen option is a small field, lagoon (sea green through teal), with
  // its words on a white face: colour round the words, never under them.
  selected: css({
    borderColor: { base: "transparent", ":hover": "transparent" },
    backgroundColor: { base: "oklch(0.7 0.11 190)", ":hover": "oklch(0.7 0.11 190)" },
    backgroundImage:
      "radial-gradient(ellipse 70% 60% at 15% 10%, oklch(0.86 0.1 150) 0, transparent 100%), radial-gradient(ellipse 60% 70% at 90% 90%, oklch(0.55 0.13 215) 0, transparent 100%)",
  }),
  face: css({
    display: "grid",
    gap: "0.25rem",
    justifyItems: "start",
    padding: "0.6875rem 0.8125rem",
    borderRadius: "0.625rem",
  }),
  chosenFace: css({
    backgroundColor: paper,
    boxShadow: "0 0 0 3px oklch(1 0 0 / 0.3), 0 8px 14px -8px oklch(0.2 0.02 270 / 0.32)",
  }),
  name: css({ fontSize: "0.9375rem", fontWeight: 600 }),
  package: css({ fontFamily: mono, fontSize: "0.75rem" }),
  note: css({ fontSize: "0.8125rem", color: quiet }),
  // A field, citrus: yellow against blue, with the commands on a pane.
  field: css({
    display: "grid",
    margin: 0,
    padding: "1.5rem",
    borderRadius: "1.25rem",
    backgroundColor: "oklch(0.9 0.1 95)",
    backgroundImage:
      "radial-gradient(ellipse 45% 70% at 10% 50%, oklch(0.72 0.16 245) 0, transparent 100%), radial-gradient(ellipse 50% 60% at 80% 20%, oklch(0.88 0.15 95) 0, transparent 100%), radial-gradient(ellipse 40% 50% at 95% 95%, oklch(0.8 0.12 230) 0, transparent 100%)",
  }),
  pane: css({
    display: "grid",
    gap: "0.375rem",
    padding: "1rem 1.25rem",
    borderRadius: "0.875rem",
    backgroundColor: paper,
    boxShadow: "0 0 0 6px oklch(1 0 0 / 0.3), 0 0 0 7px oklch(1 0 0 / 0.42), 0 34px 56px -28px oklch(0.2 0.02 270 / 0.32)",
  }),
  caption: css({ fontFamily: mono, fontSize: "0.6875rem", letterSpacing: "0.06em", textTransform: "uppercase", color: quiet }),
  command: css({ fontFamily: mono, fontSize: "0.8125rem", overflowWrap: "anywhere" }),
  prompt: css({ color: quiet, userSelect: "none" }),
}
`

const RELATION = `import { useState } from "react"
import type { FormEvent, ReactNode } from "react"
import { css, relation } from "@kirana-style/core"

// A relation names the element whose state is read (the anchor). The parts
// inside it read that state wherever they sit, with no class juggling: each
// field's label, hint and mark follow its focus and validity, and the form's
// fields follow the form.
const field = relation("field")
const form = relation("form")

const looksLikeEmail = (value: string) => /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(value)

export default function SignIn() {
  const [email, setEmail] = useState("ada@")
  const [password, setPassword] = useState("")
  const [shown, setShown] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [tried, setTried] = useState(false)
  const [signedIn, setSignedIn] = useState<string>()

  const emailState = email.length === 0 ? undefined : looksLikeEmail(email) ? "valid" : "invalid"
  const passwordState = tried && password.length === 0 ? "invalid" : undefined

  function submit(event: FormEvent) {
    event.preventDefault()
    setTried(true)
    if (emailState === "valid" && password.length > 0) setSignedIn(email)
  }

  return (
    <div sx={styles.card}>
      <aside sx={styles.aside}>
        <div sx={styles.pane}>
          <span sx={styles.label}>Sign in</span>
          <h2 sx={styles.title}>
            Welcome back.
            <span sx={styles.second}>Every mark reads its field.</span>
          </h2>
        </div>
      </aside>

      {signedIn ? (
        <section sx={styles.done}>
          <h3 sx={styles.doneTitle}>You're in.</h3>
          <p role="status" sx={styles.doneText}>
            Signed in as {signedIn}. Nothing left this page: the form only checks itself.
          </p>
          <button type="button" sx={styles.submit} onClick={() => { setSignedIn(undefined); setTried(false) }}>
            Sign out
          </button>
        </section>
      ) : (
        <form noValidate data-disabled={disabled} sx={[form.anchor, styles.form]} onSubmit={submit}>
          <Field
            id="email"
            label="Email"
            state={emailState}
            hint={emailState === "invalid" ? "An email has a name, an @ and a domain." : "The address you signed up with."}
          >
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={disabled}
              aria-invalid={emailState === "invalid"}
              aria-describedby="email-hint"
              onChange={(event) => setEmail(event.target.value)}
              sx={styles.input}
            />
          </Field>
          <Field
            id="password"
            label="Password"
            state={passwordState}
            hint={passwordState === "invalid" ? "Type any password to continue." : "Anything works here."}
            action={
              <button type="button" disabled={disabled} aria-pressed={shown} onClick={() => setShown(!shown)} sx={styles.show}>
                {shown ? "Hide" : "Show"}
              </button>
            }
          >
            <input
              id="password"
              type={shown ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              disabled={disabled}
              aria-invalid={passwordState === "invalid"}
              aria-describedby="password-hint"
              onChange={(event) => setPassword(event.target.value)}
              sx={styles.input}
            />
          </Field>
          <div sx={styles.footer}>
            <button type="submit" disabled={disabled} sx={styles.submit}>Sign in</button>
            <label sx={styles.check}>
              <input type="checkbox" checked={disabled} onChange={(event) => setDisabled(event.target.checked)} sx={styles.box} />
              Disable the form
            </label>
          </div>
        </form>
      )}
    </div>
  )
}

function Field(props: { id: string; label: string; state?: "valid" | "invalid"; hint: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div data-state={props.state} sx={[field.anchor, styles.field]}>
      <div sx={styles.top}>
        <label htmlFor={props.id} sx={styles.name}>{props.label}</label>
        {props.action}
      </div>
      <div sx={styles.control}>
        {props.children}
        <svg viewBox="0 0 16 16" aria-hidden="true" sx={styles.mark}>
          <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <span id={props.id + "-hint"} sx={styles.hint}>{props.hint}</span>
    </div>
  )
}

const ink = "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))"
const paper = "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))"
const mist = "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))"
const quiet = "light-dark(oklch(0.47 0.006 270), oklch(0.72 0.006 270))"
const line = "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))"
// Blue for focus and a right answer, red for what is wrong.
const blue = "light-dark(oklch(0.52 0.21 268), oklch(0.76 0.13 266))"
const red = "light-dark(oklch(0.55 0.2 25), oklch(0.72 0.16 25))"
const mono = '"JetBrains Mono Variable", ui-monospace, monospace'

const focused = field.within(":focus-within")
const valid = field.within('[data-state="valid"]')
const invalid = field.within('[data-state="invalid"]')
const off = form.within('[data-disabled="true"]')

const styles = {
  card: css({
    display: "grid",
    gridTemplateColumns: { base: "1fr", "@media (min-width: 44rem)": "minmax(0, 0.9fr) minmax(0, 1.1fr)" },
    width: "min(100%, 48rem)",
    overflow: "hidden",
    borderRadius: "1.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: line,
    backgroundColor: paper,
    color: ink,
  }),
  // A field, orchid: pink and magenta into violet, with the headline on a pane.
  aside: css({
    display: "grid",
    alignContent: "start",
    minHeight: { base: "13rem", "@media (min-width: 44rem)": "100%" },
    padding: "1.25rem",
    backgroundColor: "oklch(0.8 0.14 345)",
    backgroundImage:
      "radial-gradient(ellipse 60% 45% at 25% 20%, oklch(0.9 0.07 340) 0, transparent 100%), radial-gradient(ellipse 55% 60% at 85% 40%, oklch(0.62 0.22 335) 0, transparent 100%), radial-gradient(ellipse 70% 40% at 50% 100%, oklch(0.5 0.2 300) 0, transparent 100%)",
  }),
  pane: css({
    display: "grid",
    gap: "0.625rem",
    padding: "1.125rem 1.25rem",
    borderRadius: "0.875rem",
    backgroundColor: paper,
    boxShadow: "0 0 0 6px oklch(1 0 0 / 0.3), 0 0 0 7px oklch(1 0 0 / 0.42), 0 34px 56px -28px oklch(0.2 0.02 270 / 0.32)",
  }),
  label: css({ fontFamily: mono, fontSize: "0.6875rem", letterSpacing: "0.06em", textTransform: "uppercase", color: quiet }),
  title: css({
    display: "grid",
    margin: 0,
    fontSize: "1.5rem",
    fontWeight: 500,
    lineHeight: 1.15,
    letterSpacing: "-0.03em",
  }),
  second: css({ color: quiet }),
  form: css({ display: "grid", gap: "1.75rem", padding: { base: "1.5rem", "@media (min-width: 44rem)": "2.25rem" } }),
  field: css({
    display: "grid",
    gap: "0.375rem",
    opacity: { base: 1, [off]: 0.45 },
    transitionProperty: "opacity",
    transitionDuration: "150ms",
  }),
  top: css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }),
  name: css({
    fontSize: "0.8125rem",
    fontWeight: 500,
    // Nested, a wrong field stays red while it is focused.
    color: { base: quiet, [focused]: { base: blue, [invalid]: red }, [invalid]: red },
    transitionProperty: "color",
    transitionDuration: "150ms",
  }),
  control: css({ position: "relative", display: "flex", alignItems: "center" }),
  input: css({
    flexGrow: 1,
    minWidth: 0,
    height: "2.75rem",
    paddingInline: "0.875rem 2.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: line, ":hover": quiet, ":focus": { base: blue, [invalid]: red }, [invalid]: red },
    borderRadius: "0.625rem",
    // The ring is the focus indicator, in place of the outline.
    outlineStyle: "none",
    boxShadow: {
      base: "none",
      ":focus": { base: "0 0 0 3px light-dark(oklch(0.52 0.21 268 / 0.18), oklch(0.76 0.13 266 / 0.28))", [invalid]: "0 0 0 3px light-dark(oklch(0.55 0.2 25 / 0.18), oklch(0.72 0.16 25 / 0.28))" },
    },
    backgroundColor: { base: paper, ":disabled": mist },
    color: "inherit",
    fontFamily: "inherit",
    fontSize: "1rem",
    transitionProperty: "border-color, box-shadow",
    transitionDuration: "150ms",
  }),
  mark: css({
    position: "absolute",
    insetInlineEnd: "0.75rem",
    width: "1.125rem",
    height: "1.125rem",
    color: blue,
    opacity: { base: 0, [valid]: 1 },
    scale: { base: "0.6", [valid]: "1" },
    transitionProperty: "opacity, scale",
    transitionDuration: "180ms",
  }),
  hint: css({ fontSize: "0.8125rem", lineHeight: 1.45, color: { base: quiet, [invalid]: red } }),
  // A quiet key, as the page's other small controls are: ink on mist.
  show: css({
    height: "1.75rem",
    minHeight: { "@media (pointer: coarse)": "2.75rem" },
    paddingInline: "0.625rem",
    borderWidth: 0,
    borderRadius: "0.5rem",
    backgroundColor: { base: mist, ":hover:not(:disabled)": line },
    color: ink,
    fontFamily: "inherit",
    fontSize: "0.75rem",
    fontWeight: 500,
    cursor: { base: "pointer", ":disabled": "default" },
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: blue,
  }),
  footer: css({ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem", marginBlockStart: "0.25rem" }),
  submit: css({
    justifySelf: "start",
    height: "2.75rem",
    paddingInline: "1.5rem",
    borderWidth: 0,
    borderRadius: "0.625rem",
    backgroundColor: ink,
    color: paper,
    fontFamily: "inherit",
    fontSize: "0.9375rem",
    fontWeight: 500,
    cursor: { base: "pointer", ":disabled": "default" },
    opacity: { base: 1, ":hover:not(:disabled)": 0.86, [off]: 0.45 },
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: blue,
  }),
  check: css({
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    minHeight: { "@media (pointer: coarse)": "2.75rem" },
    fontSize: "0.8125rem",
    color: quiet,
    cursor: "pointer",
  }),
  box: css({ width: "1rem", height: "1rem", margin: 0, accentColor: blue, cursor: "pointer" }),
  done: css({ display: "grid", alignContent: "center", gap: "0.75rem", justifyItems: "start", padding: { base: "1.5rem", "@media (min-width: 44rem)": "2.25rem" } }),
  doneTitle: css({ margin: 0, fontSize: "1.75rem", fontWeight: 500, lineHeight: 1.1, letterSpacing: "-0.03em" }),
  doneText: css({ margin: "0 0 0.75rem", fontSize: "0.875rem", lineHeight: 1.55, color: quiet }),
}
`

const THEMES = `import { useState } from "react"
import { css, defineTheme, defineTokens, mode } from "@kirana-style/core"

// A colourway as variable tokens, with a default (azure) ...
const way = defineTokens(
  "way",
  {
    ground: "oklch(0.5 0.2 262)",
    one: "oklch(0.72 0.16 240)",
    two: "oklch(0.38 0.2 268)",
    three: "oklch(0.86 0.08 225)",
    // The ring round the chosen card: the colourway's own deep colour.
    edge: "oklch(0.55 0.2 262)",
  },
  { variable: true }
)

// ... and themes that override it for a subtree. Everything inside reads the
// new values; the card component never changes.
const ember = defineTheme(way, {
  ground: "oklch(0.74 0.16 45)",
  one: "oklch(0.9 0.09 70)",
  two: "oklch(0.68 0.21 32)",
  three: "oklch(0.7 0.12 235)",
  edge: "oklch(0.66 0.19 40)",
})
const lagoon = defineTheme(way, {
  ground: "oklch(0.7 0.11 190)",
  one: "oklch(0.86 0.1 150)",
  two: "oklch(0.55 0.13 215)",
  three: "oklch(0.9 0.08 100)",
  edge: "oklch(0.6 0.11 195)",
})
const night = defineTheme(way, {
  ground: "oklch(0.2 0.06 275)",
  one: "oklch(0.42 0.16 285)",
  two: "oklch(0.3 0.1 262)",
  three: "oklch(0.52 0.2 320)",
  edge: "oklch(0.62 0.2 300)",
})

// Four colourways, each named for what is in it. The last is set in the dark
// mode whatever the page's: mode.dark makes the subtree's light-dark() pairs
// take their night half.
const ways = [
  { name: "Azure", holds: "Deep blue through cyan to fog", theme: undefined },
  { name: "Ember", holds: "Coral and peach with a corner of blue", theme: ember },
  { name: "Lagoon", holds: "Sea green through teal, with a pale lime", theme: lagoon },
  { name: "Night", holds: "Indigo and violet, always in the dark", theme: [night, mode.dark] },
]

export default function Themes() {
  const [chosen, setChosen] = useState("Azure")
  return (
    <div sx={styles.row}>
      {ways.map((item) => (
        <div key={item.name} sx={item.theme}>
          <WayCard name={item.name} holds={item.holds} chosen={chosen === item.name} onChoose={() => setChosen(item.name)} />
        </div>
      ))}
    </div>
  )
}

function WayCard({ name, holds, chosen, onChoose }: { name: string; holds: string; chosen: boolean; onChoose: () => void }) {
  return (
    <article sx={[styles.card, chosen && styles.chosen]}>
      <div sx={styles.field} aria-hidden="true" />
      <div sx={styles.body}>
        <h3 sx={styles.name}>{name}</h3>
        <p sx={styles.holds}>{holds}</p>
        <button aria-pressed={chosen} onClick={onChoose} sx={styles.button}>
          {chosen ? "This page's colourway" : "Use " + name.toLowerCase()}
        </button>
      </div>
    </article>
  )
}

const ink = "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))"
const paper = "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))"
const mist = "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))"
const quiet = "light-dark(oklch(0.47 0.006 270), oklch(0.72 0.006 270))"
const line = "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))"
const blue = "light-dark(oklch(0.52 0.21 268), oklch(0.76 0.13 266))"

const styles = {
  row: css({ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "1rem" }),
  card: css({
    display: "grid",
    width: "13.5rem",
    overflow: "hidden",
    borderRadius: "1.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: line,
    backgroundColor: paper,
    color: ink,
    transitionProperty: "box-shadow, translate",
    transitionDuration: "200ms",
  }),
  chosen: css({ translate: "0 -4px", borderColor: "transparent", boxShadow: "0 0 0 2px " + way.edge }),
  // The field, drawn from the colourway's tokens: whichever theme is around it.
  field: css({
    height: "7rem",
    backgroundColor: way.ground,
    backgroundImage:
      "radial-gradient(ellipse 60% 55% at 25% 25%, " + way.one + " 0, transparent 100%), radial-gradient(ellipse 50% 70% at 85% 40%, " + way.two + " 0, transparent 100%), radial-gradient(ellipse 70% 40% at 50% 100%, " + way.three + " 0, transparent 100%)",
    maskImage: "linear-gradient(to bottom, black 55%, transparent)",
  }),
  body: css({ display: "grid", gap: "0.375rem", padding: "0 1.25rem 1.25rem", marginBlockStart: "-0.75rem" }),
  name: css({ margin: 0, fontSize: "1.25rem", fontWeight: 500, letterSpacing: "-0.02em" }),
  holds: css({ margin: 0, minHeight: "2.6em", fontSize: "0.8125rem", lineHeight: 1.45, color: quiet }),
  button: css({
    justifySelf: "start",
    height: "2.25rem",
    // A finger needs 44px; a mouse does not.
    minHeight: { "@media (pointer: coarse)": "2.75rem" },
    marginBlockStart: "0.5rem",
    paddingInline: "0.875rem",
    borderRadius: "0.625rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: line, '[aria-pressed="true"]': "transparent" },
    backgroundColor: { base: "transparent", ":hover": mist, '[aria-pressed="true"]': ink },
    color: { base: ink, '[aria-pressed="true"]': paper },
    fontFamily: "inherit",
    fontSize: "0.8125rem",
    fontWeight: 500,
    cursor: "pointer",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: blue,
  }),
}
`

const MOTION = `import { useEffect, useState } from "react"
import { css, keyframes, media } from "@kirana-style/core"

// keyframes() returns a name usable as animationName; frames nothing uses
// emit nothing. Each one here says something: how far the work has gone
// (fill), where the result will appear (shimmer), that it has arrived
// (settle), and that the field behind it is alive (drift).
const fill = keyframes({ from: { width: "4%" }, to: { width: "100%" } })
const shimmer = keyframes({
  from: { backgroundPosition: "200% 0" },
  to: { backgroundPosition: "-200% 0" },
})
const settle = keyframes({
  from: { opacity: 0, translate: "0 4px" },
  to: { opacity: 1, translate: "0 0" },
})
const drift = keyframes({
  from: { backgroundPosition: "0% 0%, 100% 0%, 50% 100%, 0% 100%" },
  to: { backgroundPosition: "30% 20%, 70% 30%, 40% 70%, 20% 70%" },
})

// Motion slows or stops for people who ask for less of it.
const calm = media("(prefers-reduced-motion: reduce)")

// What Kirana writes for a grid with a gap (shortened class names).
const rules = [
  "@layer kirana.atoms {",
  "  .k1 { display: grid }",
  "  .k2 { gap: 1rem }",
  "}",
]

export default function Compile() {
  const [compiling, setCompiling] = useState(true)
  const [runs, setRuns] = useState(1)
  useEffect(() => {
    if (!compiling) return
    const timer = setTimeout(() => setCompiling(false), 1800)
    return () => clearTimeout(timer)
  }, [compiling])

  return (
    <section sx={styles.field}>
      <div sx={styles.pane} aria-busy={compiling}>
        <header sx={styles.header}>
          <div sx={styles.headings}>
            <h2 sx={styles.title}>{compiling ? "Compiling app.tsx" : "Compiled app.tsx"}</h2>
            <span role="status" sx={styles.subtitle}>
              {compiling ? "Writing the stylesheet" : "Two atoms, in the atoms layer"}
            </span>
          </div>
          <button
            disabled={compiling}
            onClick={() => { setRuns(runs + 1); setCompiling(true) }}
            sx={styles.again}
          >
            Compile again
          </button>
        </header>
        {/* The bar stays when the work is done, full and green: the state always shows. */}
        <div sx={styles.track}>
          <div key={runs} data-done={!compiling} sx={styles.progress} />
        </div>
        <pre sx={styles.output}>
          {rules.map((rule, index) =>
            compiling ? (
              <span key={index} sx={styles.skeleton} style={{ width: 40 + ((index * 23) % 45) + "%" }} />
            ) : (
              <code key={index} sx={styles.rule} style={{ animationDelay: index * 60 + "ms" }}>
                {rule}
              </code>
            )
          )}
        </pre>
      </div>
    </section>
  )
}

const ink = "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))"
const paper = "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))"
const mist = "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))"
const quiet = "light-dark(oklch(0.47 0.006 270), oklch(0.72 0.006 270))"
const line = "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))"
const blue = "light-dark(oklch(0.52 0.21 268), oklch(0.76 0.13 266))"
const green = "light-dark(oklch(0.55 0.15 150), oklch(0.75 0.15 150))"
const mono = '"JetBrains Mono Variable", ui-monospace, monospace'

const styles = {
  // A field, iris: periwinkle and soft violet, drifting slowly behind the pane.
  field: css({
    display: "grid",
    width: "min(100%, 32rem)",
    padding: { base: "1.25rem", "@media (min-width: 40rem)": "2.25rem" },
    borderRadius: "1.25rem",
    backgroundColor: "oklch(0.74 0.11 276)",
    backgroundImage:
      "radial-gradient(ellipse 45% 40% at 25% 25%, oklch(0.88 0.07 300) 0, transparent 100%), radial-gradient(ellipse 40% 50% at 80% 30%, oklch(0.56 0.18 270) 0, transparent 100%), radial-gradient(ellipse 50% 35% at 70% 85%, oklch(0.92 0.06 45) 0, transparent 100%), radial-gradient(ellipse 45% 35% at 20% 80%, oklch(0.9 0.06 215) 0, transparent 100%)",
    backgroundSize: "160% 160%",
    animationName: { base: drift, [calm]: "none" },
    animationDuration: "14s",
    animationTimingFunction: "ease-in-out",
    animationIterationCount: "infinite",
    animationDirection: "alternate",
  }),
  pane: css({
    display: "grid",
    gap: "1.25rem",
    padding: "1.5rem",
    borderRadius: "0.875rem",
    backgroundColor: paper,
    boxShadow: "0 0 0 6px oklch(1 0 0 / 0.3), 0 0 0 7px oklch(1 0 0 / 0.42), 0 34px 56px -28px oklch(0.2 0.02 270 / 0.32)",
    color: ink,
  }),
  header: css({ display: "flex", alignItems: "start", justifyContent: "space-between", gap: "1rem" }),
  headings: css({ display: "grid", gap: "0.25rem" }),
  title: css({ margin: 0, fontFamily: mono, fontSize: "0.9375rem", fontWeight: 600 }),
  subtitle: css({ fontSize: "0.8125rem", color: quiet }),
  again: css({
    flexShrink: 0,
    height: "2rem",
    // A finger needs 44px; a mouse does not.
    minHeight: { "@media (pointer: coarse)": "2.75rem" },
    paddingInline: "0.75rem",
    borderRadius: "0.625rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: line, ":hover:not(:disabled)": quiet },
    backgroundColor: paper,
    color: "inherit",
    fontFamily: "inherit",
    fontSize: "0.8125rem",
    fontWeight: 500,
    cursor: { base: "pointer", ":disabled": "default" },
    opacity: { base: 1, ":disabled": 0.5 },
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: blue,
  }),
  track: css({ height: "0.375rem", borderRadius: "999px", backgroundColor: mist, overflow: "hidden" }),
  progress: css({
    width: "100%",
    height: "100%",
    borderRadius: "inherit",
    backgroundColor: { base: blue, '[data-done="true"]': green },
    animationName: fill,
    // How far the work has gone is information, so the bar always fills; for
    // people who ask for less motion it steps instead of gliding.
    animationDuration: "1.8s",
    animationTimingFunction: { base: "cubic-bezier(0.3, 0.7, 0.4, 1)", [calm]: "steps(6, end)" },
    animationFillMode: "both",
    transitionProperty: "background-color",
    transitionDuration: "300ms",
  }),
  output: css({
    display: "grid",
    gap: "0.5rem",
    minHeight: "6.75rem",
    margin: 0,
    padding: "1rem 1.125rem",
    borderRadius: "0.625rem",
    backgroundColor: mist,
    fontFamily: mono,
    fontSize: "0.8125rem",
    lineHeight: 1.5,
  }),
  skeleton: css({
    height: "0.75rem",
    marginBlock: "0.125rem",
    borderRadius: "999px",
    backgroundImage: "linear-gradient(90deg, " + line + " 25%, " + paper + " 50%, " + line + " 75%)",
    backgroundSize: "200% 100%",
    animationName: shimmer,
    animationDuration: { base: "1.4s", [calm]: "0s" },
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
  }),
  rule: css({
    whiteSpace: "pre",
    animationName: settle,
    animationDuration: { base: "260ms", [calm]: "0s" },
    animationTimingFunction: "ease-out",
    animationFillMode: "both",
  }),
}
`

const single = (
  id: string,
  title: string,
  description: string,
  code: string
): Example => ({
  id,
  title,
  description,
  files: [{ name: "app.tsx", code }],
})

export const EXAMPLES: Example[] = [
  {
    id: "starter",
    title: "Starter",
    description:
      "A card on a field: tokens, a recipe, keyframes and a counter style in their own files",
    files: [
      { name: "app.tsx", code: STARTER_APP },
      { name: "card.tsx", code: STARTER_CARD },
      { name: "field.ts", code: STARTER_FIELD },
      { name: "button.tsx", code: STARTER_BUTTON },
      { name: "tokens.ts", code: STARTER_TOKENS },
      { name: "kirana.config.ts", code: CONFIG },
    ],
  },
  single(
    "buttons",
    "Buttons",
    "One recipe: tones, sizes, a boolean variant and a combination, every call static",
    BUTTONS
  ),
  single(
    "bundlers",
    "Bundlers",
    "A chosen option by merging handles, and a grid that answers its container's width",
    BUNDLERS
  ),
  single(
    "sign-in",
    "Sign-in form",
    "Relations: labels, hints and marks read their field's focus and validity",
    RELATION
  ),
  single(
    "themes",
    "Themes",
    "A colourway as variable tokens, overridden with defineTheme, one card forced dark",
    THEMES
  ),
  single(
    "motion",
    "Motion",
    "Keyframes for progress, a placeholder, an arrival and a drifting field, calmer on request",
    MOTION
  ),
]

export const STARTER = EXAMPLES[0]!
