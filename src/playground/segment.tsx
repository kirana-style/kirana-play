/**
 * The playground's switch: a few positions on a quiet track, and one plate of the page's white
 * that slides to the chosen one. The layout, the colour scheme and a narrow screen's pane are each
 * one of these; the output's tabs are `SwitchList` (`@/components/switch.tsx`), the same thing over
 * the design system's tabs.
 */
import { css } from "@kirana-style/core"

import type { Sx } from "@/lib/kirana/sx"
import { theme } from "@/lib/kirana/tokens"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

const styles = {
  track: css({
    position: "relative",
    display: "grid",
    gridAutoFlow: "column",
    gridAutoColumns: "minmax(0, 1fr)",
    padding: "3px",
    borderRadius: "0.625rem",
    backgroundColor: theme.muted,
  }),
  thumb: css({
    position: "absolute",
    insetBlock: "3px",
    insetInlineStart: "3px",
    borderRadius: "0.4375rem",
    backgroundColor: theme.background,
    transitionProperty: "translate",
    transitionDuration: { base: "260ms", [REDUCED]: "0s" },
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  }),
  option: css({
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.375rem",
    minWidth: "2rem",
    height: "1.75rem",
    paddingInline: "0.625rem",
    borderStyle: "none",
    borderRadius: "0.4375rem",
    backgroundColor: "transparent",
    fontSize: "0.8125rem",
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    color: {
      base: theme.mutedForeground,
      ":hover": theme.foreground,
      '[aria-checked="true"]': theme.foreground,
    },
    transitionProperty: "color",
    transitionDuration: "150ms",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "-2px",
    outlineColor: theme.foreground,
  }),
}

export type SegmentOption<T extends string> = {
  id: T
  /** What assistive tech and the title say. */
  label: string
  /** What is drawn: an icon, or the label itself when left out. */
  content?: React.ReactNode
}

export function Segment<T extends string>({
  label,
  options,
  value,
  onChange,
  sx,
}: {
  label: string
  options: readonly SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  sx?: Sx
}) {
  const index = Math.max(
    0,
    options.findIndex((option) => option.id === value)
  )
  // ← and → move the choice, as in a radio group.
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = options[(index + step + options.length) % options.length]!
    onChange(next.id)
    const group = event.currentTarget
    requestAnimationFrame(() =>
      group
        .querySelector<HTMLElement>(`[data-option="${CSS.escape(next.id)}"]`)
        ?.focus()
    )
  }
  return (
    <div
      role="radiogroup"
      aria-label={label}
      sx={[styles.track, sx]}
      onKeyDown={onKeyDown}
    >
      <span
        aria-hidden="true"
        sx={styles.thumb}
        style={{
          width: `calc((100% - 6px) / ${options.length})`,
          translate: `${index * 100}% 0`,
        }}
      />
      {options.map((option) => {
        const on = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={option.content ? option.label : undefined}
            title={option.content ? option.label : undefined}
            tabIndex={on ? 0 : -1}
            data-option={option.id}
            sx={styles.option}
            onClick={() => onChange(option.id)}
          >
            {option.content ?? option.label}
          </button>
        )
      })}
    </div>
  )
}
