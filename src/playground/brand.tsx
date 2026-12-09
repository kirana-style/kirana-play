/**
 * The name in the header, as the Kirana site and kirana-ui set their own: the
 * petal K in the brand's blue beside the name in Oxanium, "kirana" semibold
 * and the product's word after it, regular, muted and a size smaller, here
 * "play" where the Kirana site writes "style". The K is drawn as the favicon
 * draws it: a gradient a part, cyan, blue and indigo.
 */
import { useId } from "react"
import { css } from "@kirana-style/core"
import type { Sx } from "@kirana-style/core"
import { theme } from "@/lib/kirana/tokens"
import { face } from "@/theme/tokens.ts"

const styles = {
  mark: css({
    display: "block",
    flexShrink: 0,
    height: "21px",
    width: "auto",
    overflow: "visible",
  }),
  wordmark: css({
    display: "inline-flex",
    alignItems: "baseline",
    gap: "0.18em",
    fontSize: "1.1875rem",
    lineHeight: 1,
    color: theme.foreground,
    whiteSpace: "nowrap",
  }),
  name: css({
    fontFamily: face.wordmark,
    fontWeight: 600,
    letterSpacing: "-0.01em",
  }),
  product: css({
    fontFamily: face.wordmark,
    fontSize: "0.84em",
    fontWeight: 400,
    color: theme.mutedForeground,
  }),
}

type Part = "stem" | "leg" | "arm"

/** The three parts, in the order they are painted: the arm lies over the stem and the leg's tip. */
const PARTS: { part: Part; d: string }[] = [
  {
    part: "stem",
    d: "M0 16.5829L0 0A5 5 0 0 1 5 5L5 8.8131A55 55 0 0 0 1.1191 13.9874A8 8 0 0 0 0 16.5829Z",
  },
  {
    part: "leg",
    d: "M8.4322 9.8213L13.9389 13.8222A5 5 0 0 1 16 17.8673L16 21.5L7.3023 15.1808A3 3 0 0 1 8.4322 9.8213Z",
  },
  {
    part: "arm",
    d: "M0 16.5829A8 8 0 0 1 1.1191 13.9874A55 55 0 0 1 9.2279 4.3493A8 8 0 0 1 12.6708 2.4335A13 13 0 0 1 16 2A8 8 0 0 1 15.2857 5.3043A5 5 0 0 1 12.8439 7.7713L4.2366 11.7819A8 8 0 0 0 0 16.5829Z",
  },
]

/** Each part's gradient: its vector in the mark's units, and its two stops (the Ocean set). */
const GRADIENTS: Record<
  Part,
  { x1: number; y1: number; x2: number; y2: number; from: string; to: string }
> = {
  stem: {
    x1: 0.047,
    y1: 16,
    x2: 4.812,
    y2: 0.824,
    from: "#06B6D4",
    to: "#A5F3FC",
  },
  leg: {
    x1: 20.603,
    y1: 22.374,
    x2: 8.177,
    y2: 23.621,
    from: "#6366F1",
    to: "#A5B4FC",
  },
  arm: {
    x1: 5.596,
    y1: 5.935,
    x2: 9.739,
    y2: 11.229,
    from: "#3B82F6",
    to: "#93C5FD",
  },
}

/** The petal K, 16 × 21.5, in the brand's blue: the same by day and by night. */
export function KiranaMark({ sx }: { sx?: Sx }) {
  const id = useId().replace(/:/g, "")
  return (
    <svg viewBox="0 0 16 21.5" sx={[styles.mark, sx]} aria-hidden="true">
      <defs>
        {PARTS.map(({ part }) => {
          const g = GRADIENTS[part]
          return (
            <linearGradient
              key={part}
              id={`${id}-${part}`}
              gradientUnits="userSpaceOnUse"
              x1={g.x1}
              y1={g.y1}
              x2={g.x2}
              y2={g.y2}
            >
              <stop offset={0} stopColor={g.from} />
              <stop offset={1} stopColor={g.to} />
            </linearGradient>
          )
        })}
      </defs>
      {PARTS.map(({ part, d }) =>
        part === "stem" ? (
          // The stem's hairline closes the seam where the arm meets it.
          <path
            key={part}
            d={d}
            fill={`url(#${id}-${part})`}
            stroke={`url(#${id}-${part})`}
            strokeWidth={0.2}
            strokeLinejoin="round"
          />
        ) : (
          <path key={part} d={d} fill={`url(#${id}-${part})`} />
        )
      )}
    </svg>
  )
}

export function Wordmark({ sx }: { sx?: Sx }) {
  return (
    <span sx={[styles.wordmark, sx]}>
      {/* The space reads the two words apart; flex layout does not draw it, the gap does. */}
      <span sx={styles.name}>kirana</span> <span sx={styles.product}>play</span>
    </span>
  )
}
