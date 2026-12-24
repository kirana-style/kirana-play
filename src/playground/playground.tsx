import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { PointerEvent } from "react"
import { css } from "@kirana-style/core"

import { Editor, languageOf } from "@/editor/editor.tsx"
import type { Diagnostic, Position } from "@/engine/protocol.ts"
import { DEFAULT_VERSION } from "@/engine/version.ts"
import { startTypeScript } from "@/language/client.ts"
import { connectFrame, frameDocument } from "@/preview/frame.ts"
import type { Frame } from "@/preview/frame.ts"
import type { Scheme } from "@/preview/protocol.ts"

import type { Example } from "./examples.ts"
import { FileTabs } from "./file-tabs.tsx"
import { Footer } from "./footer.tsx"
import { Header } from "./header.tsx"
import type { Layout } from "./header.tsx"
import { OutputPane } from "./output-pane.tsx"
import type { OutputTab } from "./output-pane.tsx"
import { Problems } from "./problems.tsx"
import { Segment } from "./segment.tsx"
import {
  filesOf,
  freshName,
  fromShared,
  initialProject,
  ordered,
  saveProject,
} from "./project.ts"
import type { Project } from "./project.ts"
import { encodeShared } from "./share.ts"
import { useCompiler } from "./use-compiler.ts"
import { breakpoint } from "@/lib/kirana/scales"
import { theme } from "@/lib/kirana/tokens"
import { field } from "@/theme/bloom.ts"

const SCHEME = "kirana-play:scheme"
/** The order `D` steps through, as the sites' theme key does. */
const SCHEME_CYCLE: readonly Scheme[] = ["system", "light", "dark"]
const LAYOUT = "kirana-play:layout"

const styles = {
  app: css({
    display: "grid",
    gridTemplateRows: "auto minmax(0, 1fr) auto",
    // The screen's width, never the code's: a column sized by its content took the longest line's,
    // and the page scrolled sideways on a phone.
    gridTemplateColumns: "minmax(0, 1fr)",
    height: "100dvh",
    overflow: "hidden",
  }),
  /** Below 64rem one pane at a time, chosen by the switch above them. */
  switcher: css({
    display: { base: "flex", [breakpoint.lg]: "none" },
    paddingInline: "0.75rem",
    paddingBlockEnd: "0.5rem",
  }),
  grow: css({ flexGrow: 1 }),
  // A column, not a grid: the pane switch is not displayed on wide screens,
  // and the panes must take the rest whether it is or not.
  main: css({ display: "flex", flexDirection: "column", minHeight: 0 }),
  panes: css({
    flexGrow: 1,
    display: "grid",
    gridTemplateRows: "minmax(0, 1fr)",
    gridTemplateColumns: "minmax(0, 1fr)",
    minHeight: 0,
    minWidth: 0,
    // The panes stand apart on the page, with air round them.
    paddingInline: { base: "0.5rem", [breakpoint.md]: "0.75rem" },
  }),
  // Both lie on a quiet tile. The output's colour is a band along its top, behind its switch;
  // what the compiler made stands under it, on a pane of the page's white.
  pane: css({
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
    minWidth: 0,
    overflow: "hidden",
    borderRadius: "1.125rem",
    backgroundColor: theme.muted,
  }),
  // One or the other, never both: merged after `hidden`, this one's flex from 64rem would survive
  // it (merging replaces entries, not properties), and a layout's hidden pane showed a 44px strip.
  hiddenSmall: css({
    display: { base: "none", [breakpoint.lg]: "flex" },
  }),
  hidden: css({ display: "none" }),
  // The code has no ground of its own: it lies on its pane's quiet tile.
  editor: css({ flexGrow: 1, flexBasis: 0, minHeight: 0 }),
  divider: css({
    display: { base: "none", [breakpoint.lg]: "block" },
    // The gap between the panes is the handle: a grip shows in it, darker under the pointer.
    position: "relative",
    touchAction: "none",
    "::after": {
      content: "''",
      position: "absolute",
      inset: 0,
      margin: "auto",
      borderRadius: "999px",
      backgroundColor: theme.mutedForeground,
      opacity: { base: 0.35, ":hover": 0.9 },
      transitionProperty: "opacity",
      transitionDuration: "150ms",
    },
  }),
  dividerSplit: css({
    width: "0.75rem",
    cursor: "col-resize",
    "::after": { width: "3px", height: "2rem" },
  }),
  dividerStacked: css({
    height: "0.75rem",
    cursor: "row-resize",
    "::after": { width: "2rem", height: "3px" },
  }),
}

/** The band over the output takes a colourway from what the output shows. */
const OUTPUT_WAYS = {
  preview: field.azure,
  css: field.orchid,
  compiled: field.lagoon,
} as const

function readStored<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T
): T {
  try {
    const value = localStorage.getItem(key)
    return allowed.includes(value as T) ? (value as T) : fallback
  } catch {
    return fallback
  }
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Blocked storage: the choice lasts for this visit only.
  }
}

export function Playground() {
  const initial = useMemo(() => initialProject(), [])
  const [project, setProject] = useState<Project>(initial.project)
  const [example, setExample] = useState<string | undefined>(initial.example)
  const [version, setVersion] = useState(initial.version ?? DEFAULT_VERSION)
  const [versions, setVersions] = useState<string[]>([DEFAULT_VERSION])
  const [scheme, setScheme] = useState<Scheme>(() =>
    readStored(SCHEME, ["light", "dark", "system"], "system")
  )
  const [layout, setLayout] = useState<Layout>(() =>
    readStored(LAYOUT, ["split", "stacked", "editor", "preview"], "split")
  )
  const [pane, setPane] = useState<"code" | "output">("code")
  const [tab, setTab] = useState<OutputTab>("preview")
  const [ratio, setRatio] = useState(0.5)
  const [shared, setShared] = useState(false)
  const [runtimeError, setRuntimeError] = useState<string>()
  const [reveal, setReveal] = useState<Position & { at: number }>()
  const [frame, setFrame] = useState<Frame>()
  // The frame is connected when it mounts; it stays mounted for the page's life.
  const frameRef = useCallback((iframe: HTMLIFrameElement | null) => {
    if (!iframe) return
    const connected = connectFrame(iframe, {
      onRendered: () => setRuntimeError(undefined),
      onError: setRuntimeError,
    })
    setFrame(connected)
    return () => connected.dispose()
  }, [])
  const panes = useRef<HTMLDivElement>(null)
  const document_ = useMemo(() => frameDocument(), [])

  const files = useMemo(() => filesOf(project), [project])
  // TypeScript for the editor, in its own worker; it reads every file so
  // imports between them resolve. Its errors wait for the engine's first
  // answer, so the two do not download at once (`src/language/client.ts`).
  const typescript = useMemo(() => startTypeScript(), [])
  useEffect(() => typescript.sync(files), [files, typescript])
  const { status, output, hover, complete } = useCompiler(version, files, frame)
  const settled = status.kind === "done" || status.kind === "failed"
  useEffect(() => {
    if (settled) typescript.release()
  }, [settled, typescript])

  useEffect(() => {
    fetch("/engine/versions")
      .then((response) => response.json() as Promise<{ versions: string[] }>)
      .then(({ versions: found }) => found.length && setVersions(found))
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.mode = scheme
    frame?.scheme(scheme)
  }, [scheme, frame])

  // `D` steps the scheme, System, Light, Dark, as on the Kirana site and Kirana UI's:
  // never while the reader types (the editor is content-editable) or holds a modifier.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "d" || event.repeat) return
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
        return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      )
        return
      event.preventDefault()
      setScheme((current) => {
        const next =
          SCHEME_CYCLE[
            (SCHEME_CYCLE.indexOf(current) + 1) % SCHEME_CYCLE.length
          ]!
        store(SCHEME, next)
        return next
      })
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => saveProject(project), 300)
    return () => clearTimeout(timer)
  }, [project])

  // Editing after opening a shared link: the link no longer describes the page.
  const edited = useRef(false)
  useEffect(() => {
    if (!edited.current) return
    if (location.hash) history.replaceState(null, "", location.pathname)
  }, [project])

  const diagnostics: Diagnostic[] = useMemo(
    () => [
      ...(output?.config ? [output.config] : []),
      ...(output?.diagnostics ?? []),
    ],
    [output]
  )
  const problems = useMemo(() => {
    const map = new Map<string, "error" | "warning">()
    for (const diagnostic of diagnostics) {
      if (diagnostic.severity === "error") map.set(diagnostic.file, "error")
      else if (diagnostic.severity === "warning" && !map.has(diagnostic.file))
        map.set(diagnostic.file, "warning")
    }
    return map
  }, [diagnostics])

  const active =
    project.files.find((file) => file.name === project.active) ??
    project.files[0]!

  const update = (next: Project, fromExample?: string) => {
    edited.current = fromExample === undefined
    setExample(fromExample)
    setProject(next)
  }

  const share = () => {
    const fragment = encodeShared({
      version,
      files: project.files,
      active: project.active,
    })
    history.replaceState(null, "", `#${fragment}`)
    edited.current = false
    void navigator.clipboard
      .writeText(location.href)
      .then(() => {
        setShared(true)
        setTimeout(() => setShared(false), 2000)
      })
      .catch(() => undefined)
  }

  // Ctrl+S or Cmd+S keeps the project as a playground can: in its link. The
  // listener stays for the page's life and calls the latest `share`.
  const shareRef = useRef(share)
  useEffect(() => {
    shareRef.current = share
  })
  useEffect(() => {
    const save = (event: KeyboardEvent) => {
      if (event.key !== "s" || !(event.ctrlKey || event.metaKey)) return
      event.preventDefault()
      shareRef.current()
    }
    window.addEventListener("keydown", save)
    return () => window.removeEventListener("keydown", save)
  }, [])

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const box = panes.current!.getBoundingClientRect()
    const stacked = layout === "stacked"
    const move = (moved: globalThis.PointerEvent) => {
      const value = stacked
        ? (moved.clientY - box.top) / box.height
        : (moved.clientX - box.left) / box.width
      setRatio(Math.min(0.8, Math.max(0.2, value)))
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    event.preventDefault()
  }

  const showCode = layout !== "preview"
  const showOutput = layout !== "editor"
  const split = showCode && showOutput
  const template = split
    ? `minmax(0, ${ratio}fr) auto minmax(0, ${1 - ratio}fr)`
    : "minmax(0, 1fr)"

  return (
    <div sx={styles.app}>
      <Header
        scheme={scheme}
        onScheme={(next) => {
          setScheme(next)
          store(SCHEME, next)
        }}
        onShare={share}
        shared={shared}
        layout={layout}
        onLayout={(next) => {
          setLayout(next)
          store(LAYOUT, next)
        }}
      />
      <div sx={styles.main}>
        <div sx={styles.switcher}>
          <Segment
            label="Pane"
            value={pane}
            onChange={setPane}
            sx={styles.grow}
            options={[
              { id: "code", label: "Code" },
              { id: "output", label: "Output" },
            ]}
          />
        </div>
        <div
          ref={panes}
          sx={[
            styles.panes,
            // Below 64rem one pane shows at a time and takes the whole width.
            layout === "stacked"
              ? css({
                  gridTemplateRows: {
                    base: "minmax(0, 1fr)",
                    [breakpoint.lg]: template,
                  },
                })
              : css({
                  gridTemplateColumns: {
                    base: "minmax(0, 1fr)",
                    [breakpoint.lg]: template,
                  },
                }),
          ]}
        >
          <section
            aria-label="Code"
            sx={[
              styles.pane,
              !showCode ? styles.hidden : pane !== "code" && styles.hiddenSmall,
            ]}
          >
            <FileTabs
              files={project.files}
              active={active.name}
              problems={problems}
              onSelect={(name) => setProject({ ...project, active: name })}
              onAdd={() => {
                const name = freshName(project.files)
                const component = name.replace(/\.tsx$/, "").replace(/\W/g, "")
                const code = `import { css } from "@kirana-style/core"\n\nexport function ${component}() {\n  return <div sx={root}>${component}</div>\n}\n\nconst root = css({ padding: "1rem" })\n`
                update({
                  files: ordered([...project.files, { name, code }]),
                  active: name,
                })
              }}
              onRename={(from, to) =>
                update({
                  files: project.files.map((file) =>
                    file.name === from ? { ...file, name: to } : file
                  ),
                  active: project.active === from ? to : project.active,
                })
              }
              onRemove={(name) => {
                const rest = project.files.filter((file) => file.name !== name)
                update({
                  files: rest,
                  active:
                    project.active === name ? rest[0]!.name : project.active,
                })
              }}
            />
            <div sx={styles.editor}>
              <Editor
                file={active.name}
                value={active.code}
                language={languageOf(active.name)}
                label={`${active.name} source`}
                diagnostics={diagnostics.filter((d) => d.file === active.name)}
                reveal={reveal}
                typescript={typescript}
                summary={output?.summaries?.[active.name]}
                kirana={hover}
                complete={complete}
                onShowCss={() => setTab("css")}
                onChange={(code) =>
                  update({
                    ...project,
                    files: project.files.map((file) =>
                      file.name === active.name ? { ...file, code } : file
                    ),
                  })
                }
              />
            </div>
            <Problems
              diagnostics={diagnostics}
              onOpen={(diagnostic) => {
                if (
                  !diagnostic.file ||
                  !project.files.some((f) => f.name === diagnostic.file)
                )
                  return
                setProject({ ...project, active: diagnostic.file })
                if (diagnostic.start)
                  setReveal({ ...diagnostic.start, at: Date.now() })
              }}
            />
          </section>
          {split && (
            <div
              role="separator"
              aria-orientation={
                layout === "stacked" ? "horizontal" : "vertical"
              }
              onPointerDown={drag}
              sx={[
                styles.divider,
                layout === "stacked"
                  ? styles.dividerStacked
                  : styles.dividerSplit,
              ]}
            />
          )}
          <div
            sx={[
              styles.pane,
              !showOutput
                ? styles.hidden
                : pane !== "output" && styles.hiddenSmall,
            ]}
          >
            <OutputPane
              way={OUTPUT_WAYS[tab]}
              tab={tab}
              onTab={setTab}
              output={output}
              frameRef={frameRef}
              frameDocument={document_}
              runtimeError={runtimeError}
            />
          </div>
        </div>
      </div>
      <Footer
        example={example}
        onExample={(chosen: Example) => {
          update(fromShared({ files: chosen.files }), chosen.id)
          if (location.hash) history.replaceState(null, "", location.pathname)
        }}
        status={status}
        version={version}
        versions={versions}
        onVersion={setVersion}
      />
    </div>
  )
}
