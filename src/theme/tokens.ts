import { defineTokens } from "@kirana-style/core"

/**
 * What the design system's `theme` (`@/lib/kirana/tokens`) has no word for: the playground's one
 * hue, crater, clear water to play in, and the colours of a problem's severity. The paper and ink
 * are the design system's own (`@/lib/kirana/paper`). Every colour is a `light-dark()` pair,
 * following the scheme on `<html>`.
 */
export const play = defineTokens(
  "play",
  {
    accent: "light-dark(oklch(0.5 0.09 185), oklch(0.82 0.1 185))",
    accentSoft:
      "light-dark(oklch(0.5 0.09 185 / 10%), oklch(0.82 0.1 185 / 14%))",
    danger: "light-dark(oklch(0.52 0.19 27), oklch(0.74 0.16 25))",
    warning: "light-dark(oklch(0.52 0.11 68), oklch(0.82 0.12 80))",
    info: "light-dark(oklch(0.5 0.12 245), oklch(0.78 0.1 245))",
  },
  { variable: true }
)

/** The faces the design system's `font` (sans and heading) leaves out: code, and the wordmark. */
export const face = defineTokens("play-face", {
  mono: '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
  /** Crimson Pro's italic, for the wordmark: EB Garamond's italic r reads as a v at its size. */
  wordmark: '"Crimson Pro Variable", ui-serif, Georgia, serif',
})
