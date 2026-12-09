/**
 * The brand's one place for colour: a field, several colours run into each other, with film grain
 * over them, a colourway a subject. What the product does stands in front of a field on a pane of
 * the page's white with a hairline rim. kirana.style draws its cards the same way; the playground
 * keeps the colourways its output's tabs take.
 */
import { css, keyframes } from "@kirana-style/core"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * A colourway: five soft shapes of colour, long and at an angle like a lens out of focus, over a
 * ground. Written as one string each: a style holds only what the compiler can read at build time.
 */
const mesh = (a: string, b: string, c: string, d: string, e: string) =>
  `radial-gradient(ellipse 30% 22% at 34% 34%, ${a} 0, transparent 100%), radial-gradient(ellipse 26% 34% at 68% 36%, ${b} 0, transparent 100%), radial-gradient(ellipse 40% 20% at 56% 66%, ${c} 0, transparent 100%), radial-gradient(ellipse 22% 26% at 30% 70%, ${d} 0, transparent 100%), radial-gradient(ellipse 62% 12% at 50% 50%, ${e} 0, transparent 100%)`

const AZURE = mesh(
  "oklch(0.72 0.16 240)",
  "oklch(0.38 0.2 268)",
  "oklch(0.86 0.08 225)",
  "oklch(0.6 0.2 255)",
  "oklch(0.95 0.03 230 / 0.6)"
)
const ORCHID = mesh(
  "oklch(0.9 0.07 340)",
  "oklch(0.62 0.22 335)",
  "oklch(0.5 0.2 300)",
  "oklch(0.86 0.1 10)",
  "oklch(0.42 0.16 320 / 0.55)"
)
const LAGOON = mesh(
  "oklch(0.86 0.1 150)",
  "oklch(0.55 0.13 215)",
  "oklch(0.9 0.08 100)",
  "oklch(0.66 0.14 175)",
  "oklch(0.96 0.03 180 / 0.6)"
)

/** A field is never still: its colours turn a little, slowly, and back. */
const turn = keyframes({
  from: { rotate: "-4deg", scale: "1" },
  to: { rotate: "6deg", scale: "1.08" },
})

/** Film grain, so the colours read as a photograph and do not band: one noise tile, in SVG. */
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 1.1 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E")`

/** A field: `sx={[field.base, field.azure]}`. Each colourway is the same by day and by night. */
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
      animationName: { base: turn, [REDUCED]: "none" },
      animationDuration: "26s",
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
      animationDirection: "alternate",
      // Under the pointer the field moves on at once: the hand is answered, not only the clock.
      translate: { base: "0 0", ":hover": "3% -2%" },
      transitionProperty: "translate",
      transitionDuration: { base: "1200ms", [REDUCED]: "0s" },
      transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
    "::after": {
      content: "''",
      position: "absolute",
      inset: 0,
      zIndex: -1,
      pointerEvents: "none",
      backgroundImage: GRAIN,
      mixBlendMode: "overlay",
      opacity: 0.55,
    },
  }),
  /** Deep blue through cyan to fog: the preview. */
  azure: css({
    backgroundColor: "oklch(0.5 0.2 262)",
    "::before": { backgroundImage: AZURE },
  }),
  /** Pink and magenta into violet: the stylesheet. */
  orchid: css({
    backgroundColor: "oklch(0.8 0.14 345)",
    "::before": { backgroundImage: ORCHID },
  }),
  /** Sea green through teal, with a pale lime: the compiled modules. */
  lagoon: css({
    backgroundColor: "oklch(0.7 0.11 190)",
    "::before": { backgroundImage: LAGOON },
  }),
}

/** What a pane is made of: the page's white, with a hairline rim. */
export const PANE = {
  fill: "light-dark(oklch(0.995 0.001 270), oklch(0.19 0.006 270))",
  rim: "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))",
} as const
