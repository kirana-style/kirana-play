/** The pieces of the interface several components share. */
import { css } from "@kirana-style/core"
import { font, radius, theme } from "@/lib/kirana/tokens"
import { face, play } from "@/theme/tokens.ts"

export const ui = {
  /** A quiet button: text and an icon on the ground, tinted on hover. */
  button: css({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.375rem",
    minHeight: "2rem",
    paddingInline: "0.625rem",
    borderWidth: 0,
    borderRadius: radius.md,
    backgroundColor: { base: "transparent", ":hover": theme.muted },
    color: { base: theme.mutedForeground, ":hover": theme.foreground },
    fontFamily: font.sans,
    fontSize: "0.8125rem",
    fontWeight: 600,
    cursor: "pointer",
    outlineColor: play.accent,
    outlineOffset: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    whiteSpace: "nowrap",
  }),
  /**
   * A tab in a strip, as the brand's switch draws one: the chosen one a plate of the page's white
   * on the pane's quiet tile, the others its words alone.
   */
  tab: css({
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    gap: "0.375rem",
    height: "1.75rem",
    paddingInline: "0.625rem",
    borderWidth: 0,
    borderRadius: "0.4375rem",
    backgroundColor: {
      base: "transparent",
      '[aria-selected="true"]': theme.background,
    },
    color: { base: theme.mutedForeground, ":hover": theme.foreground },
    fontFamily: font.sans,
    fontSize: "0.8125rem",
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
    outlineColor: play.accent,
    outlineOffset: "-2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
  }),
  selectedTab: css({
    color: { base: theme.foreground, ":hover": theme.foreground },
  }),
  /** A strip of tabs or tools along a pane's top, on the pane's own tile. */
  bar: css({
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    gap: "2px",
    minHeight: "3rem",
    paddingInline: "0.5rem",
    overflowX: "auto",
    scrollbarWidth: "none",
  }),
  mono: css({ fontFamily: face.mono }),
  label: css({
    fontFamily: face.mono,
    fontSize: "0.6875rem",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    color: theme.mutedForeground,
  }),
}
