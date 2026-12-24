/**
 * What a copy control shows: the glyph of what it copies, and for a moment after a press a green
 * tick in its place. "Copied" is said by the mark and never by a word that changes the control's
 * width.
 *
 * The two glyphs share a cell and change places with a short fade, a small scale and a touch of
 * blur, so the eye reads one mark turning into the other and not two marks swapped.
 */
import { css } from "@kirana-style/core"
import Copy01Icon from "@hugeicons/core-free-icons/Copy01Icon"
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon"

import type { Sx } from "@/lib/kirana/sx"
import { play } from "@/theme/tokens.ts"

import { Icon } from "./icon.tsx"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

const styles = {
  root: css({
    display: "inline-grid",
    placeItems: "center",
    flexShrink: 0,
    lineHeight: 0,
  }),
  glyph: css({
    gridArea: "1 / 1",
    opacity: 1,
    scale: "1",
    filter: "blur(0)",
    transitionProperty: "opacity, scale, filter",
    transitionDuration: { base: "180ms", [REDUCED]: "0s" },
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  }),
  away: css({ opacity: 0, scale: "0.6", filter: "blur(2px)" }),
  tick: css({ color: play.done }),
}

export function CopyMark({
  copied,
  size = "0.875rem",
  sx,
}: {
  /** Whether the press has just taken: the tick shows while it is true. */
  copied: boolean
  size?: string
  sx?: Sx
}) {
  return (
    <span
      sx={[styles.root, sx]}
      aria-hidden="true"
      data-copied={copied ? "" : undefined}
    >
      <Icon
        icon={Copy01Icon}
        size={size}
        sx={[styles.glyph, copied && styles.away]}
      />
      <Icon
        icon={Tick02Icon}
        size={size}
        sx={[styles.glyph, styles.tick, !copied && styles.away]}
      />
    </span>
  )
}
