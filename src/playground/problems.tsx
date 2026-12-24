import { useState } from "react"
import { css } from "@kirana-style/core"
import ArrowUp01Icon from "@hugeicons/core-free-icons/ArrowUp01Icon"

import type { Diagnostic } from "@/engine/protocol.ts"

import { Icon } from "@/components/icon.tsx"
import { ui } from "./ui.ts"
import { font, theme } from "@/lib/kirana/tokens"
import { face, play } from "@/theme/tokens.ts"

type Props = {
  diagnostics: readonly Diagnostic[]
  onOpen: (diagnostic: Diagnostic) => void
}

const styles = {
  root: css({
    maxHeight: "40%",
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
  }),
  summary: css({
    width: "100%",
    justifyContent: "flex-start",
    minHeight: "2.25rem",
    paddingInline: "1rem",
    // On the pane's quiet tile a hover in the same grey would not show: the words darken instead.
    backgroundColor: { base: "transparent", ":hover": "transparent" },
  }),
  // The problems' lamp: lit red for an error, amber for a warning, unlit when there is neither.
  lamp: css({
    width: "0.375rem",
    height: "0.375rem",
    flexShrink: 0,
    borderRadius: "50%",
    backgroundColor: theme.mutedForeground,
    opacity: 0.5,
  }),
  lampError: css({ backgroundColor: play.danger, opacity: 1 }),
  lampWarning: css({ backgroundColor: play.warning, opacity: 1 }),
  // On a narrow pane the counts give way, never the chevron.
  count: css({
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontFamily: face.mono,
    fontWeight: 500,
    color: theme.mutedForeground,
  }),
  chevron: css({
    marginInlineStart: "auto",
    transitionProperty: "transform",
    transitionDuration: "150ms",
  }),
  open: css({ transform: "rotate(180deg)" }),
  list: css({
    margin: 0,
    padding: 0,
    listStyle: "none",
    overflowY: "auto",
    paddingBlockEnd: "0.5rem",
  }),
  item: css({
    display: "grid",
    gridTemplateColumns: "auto 1fr",
    columnGap: "0.625rem",
    width: "100%",
    paddingBlock: "0.375rem",
    paddingInline: "1rem",
    borderWidth: 0,
    backgroundColor: { base: "transparent", ":hover": theme.muted },
    color: theme.foreground,
    textAlign: "start",
    fontFamily: font.sans,
    fontSize: "0.8125rem",
    lineHeight: 1.45,
    cursor: "pointer",
    outlineColor: play.accent,
    outlineOffset: "-2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
  }),
  severity: css({
    fontFamily: face.mono,
    fontSize: "0.6875rem",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    paddingBlockStart: "0.125rem",
  }),
  error: css({ color: play.danger }),
  warning: css({ color: play.warning }),
  info: css({ color: play.info }),
  where: css({
    fontFamily: face.mono,
    fontSize: "0.75rem",
    color: theme.mutedForeground,
  }),
  help: css({ display: "block", color: theme.mutedForeground }),
  clean: css({
    paddingInline: "1rem",
    paddingBlockEnd: "0.75rem",
    fontSize: "0.8125rem",
    color: theme.mutedForeground,
  }),
}

const SEVERITY = {
  error: styles.error,
  warning: styles.warning,
  info: styles.info,
}

export function Problems({ diagnostics, onOpen }: Props) {
  const [open, setOpen] = useState(true)
  const errors = diagnostics.filter((d) => d.severity === "error").length
  const warnings = diagnostics.filter((d) => d.severity === "warning").length
  return (
    <section aria-label="Problems" sx={styles.root}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        sx={[ui.button, styles.summary]}
      >
        <span
          aria-hidden="true"
          sx={[
            styles.lamp,
            errors > 0 ? styles.lampError : warnings > 0 && styles.lampWarning,
          ]}
        />
        Problems
        <span sx={styles.count}>
          {errors} {errors === 1 ? "error" : "errors"} · {warnings}{" "}
          {warnings === 1 ? "warning" : "warnings"} ·{" "}
          {diagnostics.length - errors - warnings} info
        </span>
        <Icon icon={ArrowUp01Icon} sx={[styles.chevron, open && styles.open]} />
      </button>
      {open &&
        (diagnostics.length === 0 ? (
          <p sx={styles.clean}>
            Nothing to report: every style compiled to static CSS.
          </p>
        ) : (
          <ul sx={styles.list}>
            {diagnostics.map((diagnostic, index) => (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => onOpen(diagnostic)}
                  sx={styles.item}
                >
                  <span sx={[styles.severity, SEVERITY[diagnostic.severity]]}>
                    {diagnostic.severity}
                  </span>
                  <span>
                    {diagnostic.message}{" "}
                    <span sx={styles.where}>
                      {diagnostic.code} {diagnostic.name}
                      {diagnostic.file &&
                        ` · ${diagnostic.file}${diagnostic.start ? `:${diagnostic.start.line}:${diagnostic.start.column}` : ""}`}
                    </span>
                    {diagnostic.help.map((line) => (
                      <span key={line} sx={styles.help}>
                        help: {line}
                      </span>
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ))}
    </section>
  )
}
