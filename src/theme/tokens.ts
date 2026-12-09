import { defineTokens } from "@kirana-style/core"

/**
 * What the design system's `theme` (`@/lib/kirana/tokens`) has no word for: the brand's blue, the
 * one colour outside a field (the caret, a selection, a focus ring), the colours of a problem's
 * severity and of a compile that went well, and the ground under an editor. The paper and ink are
 * the design system's own (`@/lib/kirana/paper`). Every colour is a `light-dark()` pair, following
 * the scheme on `<html>`.
 */
export const play = defineTokens(
  "play",
  {
    accent: "light-dark(oklch(0.52 0.21 268), oklch(0.76 0.13 266))",
    danger: "light-dark(oklch(0.52 0.19 27), oklch(0.74 0.16 25))",
    warning: "light-dark(oklch(0.52 0.11 68), oklch(0.82 0.12 80))",
    info: "light-dark(oklch(0.5 0.12 245), oklch(0.78 0.1 245))",
    done: "light-dark(oklch(0.52 0.14 155), oklch(0.8 0.15 155))",
    /**
     * What an editor lies on, so a line scrolled sideways passes under its gutter: the code pane's
     * quiet tile, and the output's white pane where `ground` is set to it.
     */
    ground: "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))",
  },
  { variable: true }
)

/** The faces the design system's `font` (sans and heading) leaves out: code, and the name. */
export const face = defineTokens("play-face", {
  mono: '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
  /** Oxanium, a squared sans kept for the name beside the mark alone. */
  wordmark: '"Oxanium Variable", ui-sans-serif, system-ui, sans-serif',
})
