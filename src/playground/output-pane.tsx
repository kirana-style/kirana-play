import { useMemo, useState } from "react"
import type { Ref } from "react"
import { css } from "@kirana-style/core"
import type { Sx } from "@kirana-style/core"
import { gzipSync, strToU8 } from "fflate"

import { Editor } from "@/editor/editor.tsx"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Toggle } from "@/components/ui/toggle"
import { CopyMark } from "@/components/copy-mark.tsx"
import { SwitchList, SwitchTab } from "@/components/switch.tsx"

import { formatBytes, layersOf } from "./stylesheet.ts"
import { ui } from "./ui.ts"
import type { Compiled } from "./use-compiler.ts"
import { theme } from "@/lib/kirana/tokens"
import { PANE, field } from "@/theme/bloom.ts"
import { face, play } from "@/theme/tokens.ts"

export type OutputTab = "preview" | "css" | "compiled"

type Props = {
  /** The colourway of the band over the output: one a tab. */
  way: Sx
  tab: OutputTab
  onTab: (tab: OutputTab) => void
  output?: Compiled
  frameRef: Ref<HTMLIFrameElement>
  frameDocument: string
  runtimeError?: string
}

const TABS: { id: OutputTab; label: string }[] = [
  { id: "preview", label: "Preview" },
  { id: "css", label: "CSS" },
  { id: "compiled", label: "Compiled" },
]

/** The space between two pieces on the output's tile. */
const GAP = "0.75rem"

const styles = {
  root: css({
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
    minWidth: 0,
    height: "100%",
  }),
  // The band: the one place the output has colour. It holds the switch and nothing else.
  head: css({
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    padding: GAP,
  }),
  // The switch stands on the field, so it is pane too.
  onField: css({
    backgroundColor: { "*": null, base: PANE.fill },
    backdropFilter: "blur(18px) saturate(1.5)",
  }),
  // Under the band, one measure round everything and one between its pieces.
  body: css({
    position: "relative",
    flexGrow: 1,
    minHeight: 0,
    margin: GAP,
  }),
  fill: css({
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
    gap: GAP,
    minHeight: 0,
  }),
  /** The page's white on the output's tile: what the compiler made stands on it. */
  pane: css({
    position: "relative",
    flexGrow: 1,
    flexBasis: 0,
    minHeight: 0,
    overflow: "hidden",
    borderRadius: "0.875rem",
    backgroundColor: PANE.fill,
    boxShadow: `0 0 0 1px ${PANE.rim}`,
    // An editor on it lies on the pane's white, gutter and all.
    [play.ground]: PANE.fill,
  }),
  frame: css({
    display: "block",
    width: "100%",
    height: "100%",
    borderWidth: 0,
    backgroundColor: theme.background,
  }),
  overlay: css({
    position: "absolute",
    insetInline: "1rem",
    insetBlockEnd: "1rem",
    padding: "0.75rem 1rem",
    borderRadius: "0.625rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: play.danger,
    backgroundColor: theme.card,
    color: theme.foreground,
    fontFamily: face.mono,
    fontSize: "0.75rem",
    lineHeight: 1.5,
    whiteSpace: "pre-wrap",
    boxShadow: "0 8px 24px light-dark(oklch(0 0 0 / 8%), oklch(0 0 0 / 45%))",
  }),
  overlayLabel: css({
    display: "block",
    marginBlockEnd: "0.25rem",
    color: play.danger,
  }),
  /** A strip of tools over a pane: the page's white too, so its words are read. */
  tools: css({
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    gap: "0.25rem",
    paddingInline: "0.5rem",
    minHeight: "2.75rem",
    borderRadius: "0.75rem",
    backgroundColor: PANE.fill,
    boxShadow: `0 0 0 1px ${PANE.rim}`,
    overflowX: "auto",
    scrollbarWidth: "none",
  }),
  chip: css({ fontFamily: face.mono }),
  size: css({
    marginInlineStart: "auto",
    paddingInline: "0.5rem",
    fontFamily: face.mono,
    fontSize: "0.75rem",
    color: theme.mutedForeground,
    whiteSpace: "nowrap",
  }),
  module: css({ fontFamily: face.mono }),
}

/**
 * The output as a production build ships it, when the engine can write it
 * (0.4.3 and later): dense names, the stylesheet minified, the tokens nothing
 * names left out. An older engine minifies with the readable names.
 */
type Shipped = {
  on: boolean
  set: (on: boolean) => void
  production: Compiled["production"]
}

function ShippedToggle({ shipped }: { shipped: Shipped }) {
  return (
    <Toggle
      size="sm"
      pressed={shipped.on}
      onPressedChange={shipped.set}
      title={
        shipped.production
          ? "As a production build ships it: dense names, minified, the tokens nothing names left out"
          : "Minified, with readable names: this engine cannot write dense names"
      }
    >
      {shipped.production ? "Production" : "Minified"}
    </Toggle>
  )
}

function CssView({
  css: full,
  minified,
  shipped,
}: {
  css: string
  minified: string
  shipped: Shipped
}) {
  const [layer, setLayer] = useState("all")
  const [copied, setCopied] = useState(false)
  const stylesheet = !shipped.on
    ? full
    : (shipped.production?.stylesheet ?? minified)
  const layers = useMemo(() => layersOf(stylesheet), [stylesheet])
  const shown =
    layer === "all"
      ? stylesheet
      : (layers.find((l) => l.name === layer)?.css ?? "")
  const sizes = useMemo(() => {
    const bytes = strToU8(stylesheet)
    return { raw: bytes.length, gzip: gzipSync(bytes, { level: 9 }).length }
  }, [stylesheet])
  return (
    <>
      <div sx={styles.tools}>
        <ToggleGroup
          aria-label="Layer"
          size="sm"
          spacing={1}
          value={[layer]}
          onValueChange={(next: string[]) => {
            if (next[0]) setLayer(next[0])
          }}
        >
          {[{ name: "all" }, ...layers].map(({ name }) => (
            <ToggleGroupItem key={name} value={name} sx={styles.chip}>
              {name === "all" ? "All" : name.replace(/^kirana\./, "")}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <span sx={styles.size}>
          {formatBytes(sizes.raw)} · {formatBytes(sizes.gzip)} gzip
        </span>
        <ShippedToggle shipped={shipped} />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={copied ? "Stylesheet copied" : "Copy the stylesheet"}
          title="Copy the stylesheet"
          onClick={() => {
            void navigator.clipboard.writeText(shown).then(() => {
              setCopied(true)
              setTimeout(() => setCopied(false), 1500)
            })
          }}
        >
          <CopyMark copied={copied} size="1rem" />
        </Button>
      </div>
      <div sx={styles.pane}>
        <Editor
          file="stylesheet.css"
          value={shown}
          language="css"
          readOnly
          label="Compiled CSS"
        />
      </div>
    </>
  )
}

function CompiledView({
  compiled,
  shipped,
}: {
  compiled: Record<string, string>
  shipped: Shipped
}) {
  const files = Object.keys(compiled)
  // A module Kirana did not rewrite ships as it is.
  const dense = shipped.on ? shipped.production?.modules : undefined
  const [chosen, setChosen] = useState<string>()
  const file = chosen && files.includes(chosen) ? chosen : files[0]
  return (
    <>
      <div sx={styles.tools}>
        <Select
          value={file ?? null}
          onValueChange={(next) => {
            if (typeof next === "string") setChosen(next)
          }}
        >
          <SelectTrigger size="sm" aria-label="Module" sx={styles.module}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="start">
            {files.map((name) => (
              <SelectItem key={name} value={name} sx={styles.module}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span sx={styles.size}>
          {dense ? "with a production build's names" : "as Kirana rewrites it"}
        </span>
        {shipped.production && <ShippedToggle shipped={shipped} />}
      </div>
      <div sx={styles.pane}>
        {file && (
          <Editor
            file={`compiled:${file}`}
            value={(dense?.[file] ?? compiled[file]) || ""}
            language="tsx"
            readOnly
            label={`${file} compiled`}
          />
        )}
      </div>
    </>
  )
}

export function OutputPane({
  way,
  tab,
  onTab,
  output,
  frameRef,
  frameDocument,
  runtimeError,
}: Props) {
  // One switch for the CSS and Compiled tabs: names match across them.
  const [on, set] = useState(false)
  const shipped: Shipped = { on, set, production: output?.production }
  return (
    <Tabs
      value={tab}
      onValueChange={(next) => onTab(next as OutputTab)}
      aria-label="Output"
      render={<section />}
      sx={styles.root}
    >
      <div sx={[field.base, way, styles.head]}>
        <SwitchList sx={styles.onField}>
          {TABS.map(({ id, label }) => (
            <SwitchTab key={id} value={id}>
              {label}
            </SwitchTab>
          ))}
        </SwitchList>
      </div>
      <div sx={styles.body}>
        {/* The frame stays mounted on every tab: it also evaluates the configuration.
            Without allow-same-origin it is an opaque origin; allow-forms lets a
            project's form fire its submit event, which a sandbox otherwise drops. */}
        <TabsContent value="preview" keepMounted sx={styles.fill}>
          <div sx={styles.pane}>
            <iframe
              ref={frameRef}
              title="Preview"
              sandbox="allow-scripts allow-forms"
              srcDoc={frameDocument}
              sx={styles.frame}
            />
            {runtimeError && (
              <div role="alert" sx={styles.overlay}>
                <span sx={ui.label}>
                  <span sx={styles.overlayLabel}>The preview failed</span>
                </span>
                {runtimeError}
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="css" sx={styles.fill}>
          <CssView
            css={output?.css ?? ""}
            minified={output?.minified ?? ""}
            shipped={shipped}
          />
        </TabsContent>
        <TabsContent value="compiled" sx={styles.fill}>
          <CompiledView compiled={output?.compiled ?? {}} shipped={shipped} />
        </TabsContent>
      </div>
    </Tabs>
  )
}
