import { css } from "@kirana-style/core"
import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Icon } from "@/components/icon.tsx"

import { EXAMPLES } from "./examples.ts"
import type { Example } from "./examples.ts"
import type { Status } from "./use-compiler.ts"
import { breakpoint } from "@/lib/kirana/scales"
import { theme } from "@/lib/kirana/tokens"
import { face, play } from "@/theme/tokens.ts"

type Props = {
  example?: string
  onExample: (example: Example) => void
  status: Status
  version: string
  versions: readonly string[]
  onVersion: (version: string) => void
}

const styles = {
  footer: css({
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    minHeight: "3rem",
    paddingInline: { base: "0.75rem", [breakpoint.md]: "1.25rem" },
  }),
  exampleLabel: css({
    display: { base: "none", [breakpoint.sm]: "inline" },
    color: theme.mutedForeground,
    fontWeight: 500,
  }),
  wide: css({
    display: { base: "none", [breakpoint.sm]: "inline" },
  }),
  exampleName: css({ color: theme.foreground }),
  menu: css({ width: "min(21rem, calc(100vw - 1rem))" }),
  option: css({ alignItems: "start" }),
  optionCopy: css({ display: "grid", gap: "0.125rem" }),
  optionTitle: css({ fontSize: "0.8125rem", fontWeight: 600 }),
  optionText: css({ fontSize: "0.75rem", color: theme.mutedForeground }),
  status: css({
    flexGrow: 1,
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontFamily: face.mono,
    fontSize: "0.75rem",
    color: theme.mutedForeground,
  }),
  failed: css({ color: play.danger }),
  // The compiler's lamp: green when the last compile went through, red when it failed, unlit
  // while the engine starts or works.
  lamp: css({
    display: "inline-block",
    width: "0.375rem",
    height: "0.375rem",
    marginInlineEnd: "0.5rem",
    borderRadius: "50%",
    backgroundColor: theme.mutedForeground,
    opacity: 0.5,
    verticalAlign: "0.1em",
  }),
  lampDone: css({ backgroundColor: play.done, opacity: 1 }),
  lampFailed: css({ backgroundColor: play.danger, opacity: 1 }),
  versionLabel: css({
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.8125rem",
    fontWeight: 500,
    color: theme.mutedForeground,
  }),
  version: css({ fontFamily: face.mono }),
}

function statusText(status: Status): string {
  switch (status.kind) {
    case "loading":
      return `Starting Kirana ${status.version}…`
    case "compiling":
      return "Compiling…"
    case "done":
      return `Compiled in ${status.ms < 10 ? status.ms.toFixed(1) : Math.round(status.ms)} ms`
    case "failed":
      return status.message
  }
}

export function Footer({
  example,
  onExample,
  status,
  version,
  versions,
  onVersion,
}: Props) {
  const choices = versions.includes(version) ? versions : [version, ...versions]
  const current = EXAMPLES.find((item) => item.id === example)

  return (
    <footer sx={styles.footer}>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
          <span sx={styles.exampleLabel}>Example</span>
          <span sx={styles.exampleName}>
            {current?.title ?? "Your project"}
          </span>
          <Icon icon={ArrowDown01Icon} />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" sx={styles.menu}>
          <DropdownMenuRadioGroup
            value={example ?? ""}
            onValueChange={(id: string) => {
              const chosen = EXAMPLES.find((item) => item.id === id)
              if (chosen) onExample(chosen)
            }}
          >
            {EXAMPLES.map((item) => (
              <DropdownMenuRadioItem
                key={item.id}
                value={item.id}
                // Choosing an example is the whole errand: the menu closes.
                closeOnClick
                sx={styles.option}
              >
                <span sx={styles.optionCopy}>
                  <span sx={styles.optionTitle}>{item.title}</span>
                  <span sx={styles.optionText}>{item.description}</span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <span
        role="status"
        data-state={status.kind}
        title={statusText(status)}
        sx={[styles.status, status.kind === "failed" && styles.failed]}
      >
        <span
          aria-hidden="true"
          sx={[
            styles.lamp,
            status.kind === "done" && styles.lampDone,
            status.kind === "failed" && styles.lampFailed,
          ]}
        />
        {statusText(status)}
      </span>
      <div sx={styles.versionLabel}>
        <span sx={styles.wide} aria-hidden="true">
          Kirana
        </span>
        <Select
          value={version}
          onValueChange={(next) => {
            if (typeof next === "string") onVersion(next)
          }}
        >
          <SelectTrigger
            size="sm"
            aria-label="Kirana version"
            sx={styles.version}
          >
            <SelectValue>{(value: string) => `v${value}`}</SelectValue>
          </SelectTrigger>
          <SelectContent side="top" alignItemWithTrigger={false}>
            {choices.map((choice) => (
              <SelectItem key={choice} value={choice} sx={styles.version}>
                v{choice}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </footer>
  )
}
