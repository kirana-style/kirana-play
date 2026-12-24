import { useState } from "react"
import { css } from "@kirana-style/core"
import Add01Icon from "@hugeicons/core-free-icons/Add01Icon"
import Cancel01Icon from "@hugeicons/core-free-icons/Cancel01Icon"
import FileCodeIcon from "@hugeicons/core-free-icons/FileCodeIcon"
import Settings02Icon from "@hugeicons/core-free-icons/Settings02Icon"

import { CONFIG_FILE } from "@/engine/protocol.ts"

import { Button } from "@/components/ui/button"
import { Icon } from "@/components/icon.tsx"

import { invalidName } from "./project.ts"
import type { ProjectFile } from "./project.ts"
import { ui } from "./ui.ts"
import { theme } from "@/lib/kirana/tokens"
import { face, play } from "@/theme/tokens.ts"

type Props = {
  files: ProjectFile[]
  active: string
  problems: ReadonlyMap<string, "error" | "warning">
  onSelect: (name: string) => void
  onAdd: () => void
  onRename: (from: string, to: string) => void
  onRemove: (name: string) => void
}

/** Under the chosen tab: a hairline rim and a short fall, as a plate of the brand's switch lies. */
const PLATE = `0 0 0 1px ${theme.border}, 0 1px 2px oklch(0.2 0.02 270 / 0.1), 0 3px 8px -4px oklch(0.2 0.02 270 / 0.18)`

const styles = {
  // A file's tab: its words quiet, a shade under the pointer; the chosen one a raised plate of the
  // page's white with its words in ink and its icon in the brand's blue.
  tab: css({
    height: "2rem",
    paddingInline: "0.75rem 0.375rem",
    borderRadius: "0.5rem",
    backgroundColor: {
      base: "transparent",
      ":hover": "light-dark(oklch(0.19 0.006 270 / 0.05), oklch(1 0 0 / 0.06))",
      '[aria-selected="true"]': theme.background,
    },
    boxShadow: { base: "none", '[aria-selected="true"]': PLATE },
    transitionProperty: "background-color, box-shadow, color",
    transitionDuration: "150ms",
  }),
  bar: css({ gap: "0.25rem" }),
  icon: css({
    color: {
      base: theme.mutedForeground,
      ':is([aria-selected="true"] *)': play.accent,
    },
    opacity: { base: 0.7, ':is([aria-selected="true"] *)': 1 },
  }),
  dot: css({
    width: "0.375rem",
    height: "0.375rem",
    borderRadius: "999px",
    flexShrink: 0,
  }),
  error: css({ backgroundColor: play.danger }),
  warning: css({ backgroundColor: play.warning }),
  // Shown on the chosen tab and the one under the pointer, so a row of files is not a row of crosses.
  close: css({
    display: "grid",
    placeItems: "center",
    width: "1.25rem",
    height: "1.25rem",
    borderRadius: "0.3125rem",
    color: theme.mutedForeground,
    backgroundColor: { base: "transparent", ":hover": theme.muted },
    opacity: {
      base: 0,
      ':is([role="tab"]:hover *)': 0.7,
      ':is([aria-selected="true"] *)': 0.7,
      ":hover": 1,
    },
    transitionProperty: "opacity",
    transitionDuration: "150ms",
  }),
  input: css({
    width: "9rem",
    minHeight: "1.75rem",
    marginBlock: "auto",
    marginInline: "0.25rem",
    paddingInline: "0.5rem",
    borderRadius: "0.375rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: play.accent, '[aria-invalid="true"]': play.danger },
    backgroundColor: theme.background,
    color: theme.foreground,
    fontFamily: face.mono,
    fontSize: "0.75rem",
    outlineStyle: "none",
  }),
  add: css({ flexShrink: 0, marginBlock: "auto", marginInline: "0.25rem" }),
}

export function FileTabs({
  files,
  active,
  problems,
  onSelect,
  onAdd,
  onRename,
  onRemove,
}: Props) {
  const [editing, setEditing] = useState<{ from: string; to: string }>()
  const error = editing
    ? invalidName(editing.to, files, editing.from)
    : undefined

  const finish = () => {
    if (editing && !error && editing.to !== editing.from)
      onRename(editing.from, editing.to)
    setEditing(undefined)
  }

  return (
    <div role="tablist" aria-label="Files" sx={[ui.bar, styles.bar]}>
      {files.map((file) => {
        const selected = file.name === active
        const config = file.name === CONFIG_FILE
        const problem = problems.get(file.name)
        if (editing?.from === file.name)
          return (
            <input
              key={file.name}
              autoFocus
              aria-label={`Rename ${file.name}`}
              aria-invalid={error !== undefined}
              title={error}
              value={editing.to}
              onChange={(event) =>
                setEditing({ ...editing, to: event.target.value.trim() })
              }
              onBlur={finish}
              onKeyDown={(event) => {
                if (event.key === "Enter") finish()
                if (event.key === "Escape") setEditing(undefined)
              }}
              sx={styles.input}
            />
          )
        return (
          <div
            key={file.name}
            role="tab"
            tabIndex={selected ? 0 : -1}
            aria-selected={selected}
            title={config ? file.name : `${file.name}: double-click to rename`}
            onClick={() => onSelect(file.name)}
            onDoubleClick={() =>
              !config && setEditing({ from: file.name, to: file.name })
            }
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ")
                onSelect(file.name)
              if (event.key === "F2" && !config)
                setEditing({ from: file.name, to: file.name })
            }}
            sx={[ui.tab, styles.tab, selected && ui.selectedTab]}
          >
            <Icon
              icon={config ? Settings02Icon : FileCodeIcon}
              sx={styles.icon}
            />
            <span sx={ui.mono}>{file.name}</span>
            {problem && (
              <span
                aria-label={problem === "error" ? "has errors" : "has warnings"}
                sx={[
                  styles.dot,
                  problem === "error" ? styles.error : styles.warning,
                ]}
              />
            )}
            {!config && files.length > 1 && (
              <span
                role="button"
                tabIndex={-1}
                aria-label={`Remove ${file.name}`}
                title={`Remove ${file.name}`}
                onClick={(event) => {
                  event.stopPropagation()
                  onRemove(file.name)
                }}
                sx={styles.close}
              >
                <Icon icon={Cancel01Icon} size="0.75rem" />
              </span>
            )}
          </div>
        )
      })}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Add a file"
        title="Add a file"
        onClick={onAdd}
        sx={styles.add}
      >
        <Icon icon={Add01Icon} />
      </Button>
    </div>
  )
}
