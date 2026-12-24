/**
 * CodeMirror's look. CodeMirror styles its own parts (`.cm-*`) through its
 * theme extension, so this is the one place the playground's colours are not
 * written with `css()`: they are the brand's `light-dark()` pairs as literals
 * (or the playground's tokens, read as their variables), and code is
 * highlighted in GitHub's light and dark palettes, as everywhere Kirana shows
 * code.
 */
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language"
import { EditorView } from "@codemirror/view"
import { tags } from "@lezer/highlight"

import { play } from "@/theme/tokens.ts"

const muted = "light-dark(oklch(0.47 0.006 270), oklch(0.72 0.006 270))"
const ink = "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))"
const line = "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))"
const paper = "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))"
const mist = "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))"
const sans = '"Geist Variable", ui-sans-serif, system-ui, sans-serif'
/** The brand's blue, for the caret, a selection and a matching bracket. */
const accent = play.accent
/** What the editor lies on, so a line scrolled sideways passes under the gutter. */
const ground = play.ground

export const editorTheme = EditorView.theme({
  "&": {
    height: "100%",
    fontSize: "13px",
    backgroundColor: "transparent",
    color: "inherit",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily:
      '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
    lineHeight: "1.65",
    fontVariantLigatures: "none",
    overflow: "auto",
  },
  ".cm-content": { paddingBlock: "0.75rem", caretColor: accent },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: accent,
    borderLeftWidth: "2px",
  },
  ".cm-gutters": {
    backgroundColor: ground,
    color: muted,
    border: "none",
    paddingInlineStart: "0.25rem",
  },
  ".cm-lineNumbers .cm-gutterElement": {
    minWidth: "2.5ch",
    paddingInline: "0.5rem 0.75rem",
  },
  // A shade of ink over whatever the editor lies on: the tile or the pane.
  ".cm-activeLine": {
    backgroundColor:
      "light-dark(oklch(0.19 0.006 270 / 0.045), oklch(1 0 0 / 0.05))",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent",
    color: ink,
  },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection":
    {
      backgroundColor:
        "light-dark(oklch(0.52 0.21 268 / 18%), oklch(0.76 0.13 266 / 24%))",
    },
  ".cm-matchingBracket": {
    backgroundColor:
      "light-dark(oklch(0.52 0.21 268 / 12%), oklch(0.76 0.13 266 / 18%))",
    outline: "none",
  },
  ".cm-tooltip": {
    border: `1px solid ${line}`,
    backgroundColor: paper,
    borderRadius: "0.625rem",
    overflow: "hidden",
    boxShadow: "0 8px 24px light-dark(oklch(0 0 0 / 10%), oklch(0 0 0 / 50%))",
  },
  ".cm-tooltip-lint": { maxWidth: "36rem" },
  // Kirana's card and TypeScript's type together can outgrow the screen: one
  // scroll for both.
  ".cm-tooltip.cm-tooltip-hover": {
    maxHeight: "min(36rem, 75vh)",
    overflowY: "auto",
  },
  ".cm-diagnostic": {
    fontFamily: sans,
    fontSize: "12.5px",
    padding: "0.5rem 0.75rem",
    borderLeftWidth: "3px",
  },
  ".cm-diagnostic-error": {
    borderLeftColor: "light-dark(oklch(0.52 0.19 27), oklch(0.74 0.16 25))",
  },
  ".cm-diagnostic-warning": {
    borderLeftColor: "light-dark(oklch(0.52 0.11 68), oklch(0.82 0.12 80))",
  },
  ".cm-diagnostic-info": {
    borderLeftColor: "light-dark(oklch(0.5 0.12 245), oklch(0.78 0.1 245))",
  },
  ".cm-lintRange-error": {
    backgroundImage: "none",
    textDecoration:
      "underline wavy light-dark(oklch(0.52 0.19 27), oklch(0.74 0.16 25))",
    textUnderlineOffset: "3px",
  },
  ".cm-lintRange-warning": {
    backgroundImage: "none",
    textDecoration:
      "underline wavy light-dark(oklch(0.52 0.11 68), oklch(0.82 0.12 80))",
    textUnderlineOffset: "3px",
  },
  ".cm-lintRange-info": {
    backgroundImage: "none",
    textDecoration:
      "underline dotted light-dark(oklch(0.5 0.12 245), oklch(0.78 0.1 245))",
    textUnderlineOffset: "3px",
  },
  ".cm-panels": { backgroundColor: "transparent", color: "inherit" },
  // TypeScript's completion list and its hover card (`typescript.ts`).
  ".cm-tooltip.cm-tooltip-autocomplete > ul": {
    fontFamily:
      '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: "12.5px",
    maxHeight: "16rem",
    minWidth: "16rem",
    padding: "0.25rem",
  },
  ".cm-tooltip.cm-tooltip-autocomplete > ul > li": {
    padding: "0.1875rem 0.5rem",
    borderRadius: "0.375rem",
    lineHeight: "1.5",
  },
  ".cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]": {
    backgroundColor:
      "light-dark(oklch(0.52 0.21 268 / 12%), oklch(0.76 0.13 266 / 18%))",
    color: "inherit",
  },
  ".cm-completion-deprecated .cm-completionLabel": {
    textDecoration: "line-through",
    opacity: 0.6,
  },
  ".cm-completionIcon": { opacity: 0.6, width: "1.25em" },
  // A colour token's row: its swatch stands where the icon would.
  ".cm-completionIcon-colour": { display: "none" },
  ".cm-completionIcon.cm-kirana-colour": { opacity: 1 },
  ".cm-kirana-colour > .cm-kirana-swatch": { marginInlineEnd: 0 },
  ".cm-completionMatchedText": { textDecoration: "none", fontWeight: 700 },
  ".cm-tooltip.cm-completionInfo": { padding: 0, maxWidth: "32rem" },
  ".cm-ts-info": { padding: "0.5rem 0.75rem", maxWidth: "36rem" },
  ".cm-ts-signature": {
    display: "block",
    fontFamily:
      '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: "12.5px",
    lineHeight: "1.55",
    whiteSpace: "pre-wrap",
  },
  // The signature's parts in the palette the code is highlighted with.
  ".cm-ts-keyword": { color: "light-dark(#cf222e, #ff7b72)" },
  ".cm-ts-stringLiteral": { color: "light-dark(#0a3069, #a5d6ff)" },
  ".cm-ts-numericLiteral, .cm-ts-propertyName": {
    color: "light-dark(#0550ae, #79c0ff)",
  },
  ".cm-ts-functionName, .cm-ts-methodName": {
    color: "light-dark(#8250df, #d2a8ff)",
  },
  ".cm-ts-className, .cm-ts-interfaceName, .cm-ts-aliasName, .cm-ts-enumName, .cm-ts-typeParameterName":
    { color: "light-dark(#953800, #ffa657)" },
  ".cm-ts-punctuation, .cm-ts-operator": { color: muted },
  // Kirana's summary after `sx={…}`, its code lens and its hover (`kirana.ts`),
  // each group of properties in a colour of the code's palette.
  ".cm-kirana-hint": {
    marginInlineStart: "1.5ch",
    fontSize: "12px",
    color: muted,
    whiteSpace: "nowrap",
  },
  ".cm-kirana-layout": { color: "light-dark(#0550ae, #79c0ff)" },
  ".cm-kirana-box": { color: "light-dark(#116329, #7ee787)" },
  ".cm-kirana-size": { color: "light-dark(#1b7c83, #76e3ea)" },
  ".cm-kirana-colour": { color: "light-dark(#953800, #ffa657)" },
  ".cm-kirana-type": { color: "light-dark(#7d4e00, #e3b341)" },
  ".cm-kirana-border": { color: "light-dark(#8250df, #d2a8ff)" },
  ".cm-kirana-swatch": {
    display: "inline-block",
    width: "0.75em",
    height: "0.75em",
    marginInlineEnd: "0.3em",
    verticalAlign: "-0.05em",
    borderRadius: "2px",
    boxShadow: "0 0 0 1px light-dark(oklch(0 0 0 / 18%), oklch(1 0 0 / 22%))",
  },
  ".cm-kirana-lens": { lineHeight: "1.4", paddingBlockStart: "0.25rem" },
  ".cm-kirana-lens > button": {
    padding: 0,
    border: "none",
    background: "none",
    color: muted,
    fontFamily: sans,
    fontSize: "11.5px",
    cursor: "pointer",
  },
  ".cm-kirana-lens > button:hover": {
    color: accent,
    textDecoration: "underline",
    textUnderlineOffset: "2px",
  },
  // The style card, as VS Code shows it: the language server colours each
  // property by its group with VS Code's chart colours, set here to the
  // summary's.
  ".cm-kirana-hover": {
    "--vscode-charts-blue": "light-dark(#0550ae, #79c0ff)",
    "--vscode-charts-green": "light-dark(#116329, #7ee787)",
    "--vscode-terminal-ansiCyan": "light-dark(#1b7c83, #76e3ea)",
    "--vscode-charts-orange": "light-dark(#953800, #ffa657)",
    "--vscode-charts-yellow": "light-dark(#7d4e00, #e3b341)",
    "--vscode-charts-purple": "light-dark(#8250df, #d2a8ff)",
    "--vscode-descriptionForeground": muted,
    display: "grid",
    justifyItems: "start",
    gap: "0.5rem",
    maxWidth: "min(40rem, calc(100vw - 2rem))",
    padding: "0.75rem 0.875rem",
    fontFamily: sans,
    fontSize: "13px",
    lineHeight: "1.5",
  },
  ".cm-kirana-hover p": { margin: 0 },
  // Inline, as markdown places them: the page's reset makes images blocks.
  ".cm-kirana-hover img": {
    display: "inline-block",
    verticalAlign: "middle",
    maxWidth: "100%",
  },
  // The brand's icon before "Kirana".
  ".cm-kirana-hover > p:first-child > img:first-child": {
    marginInlineEnd: "0.25rem",
    verticalAlign: "-2px",
  },
  ".cm-kirana-hover pre, .cm-kirana-hover code": {
    fontFamily:
      '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: "12px",
  },
  ".cm-kirana-hover code": {
    padding: "0.0625rem 0.3125rem",
    borderRadius: "0.25rem",
    backgroundColor: mist,
  },
  ".cm-kirana-hover pre": {
    justifySelf: "stretch",
    margin: 0,
    padding: "0.5rem 0.625rem",
    borderRadius: "0.375rem",
    whiteSpace: "pre",
    overflowX: "auto",
    lineHeight: 1.45,
    backgroundColor: mist,
  },
  ".cm-kirana-hover table": { borderCollapse: "collapse" },
  ".cm-kirana-hover th": {
    padding: "0 1.25rem 0.375rem 0",
    textAlign: "start",
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  ".cm-kirana-hover td": {
    padding: "0.125rem 1.25rem 0.125rem 0",
    verticalAlign: "middle",
  },
  // The box model stays at the top beside a recipe's long list.
  ".cm-kirana-hover td:has(> img:only-child)": { verticalAlign: "top" },
  // A swatch between a property and its value.
  ".cm-kirana-hover td img": { marginInline: "0.125rem 0.25rem" },
  // A condition and a property on one line; the value wraps.
  ".cm-kirana-hover td:not(:last-child)": { whiteSpace: "nowrap" },
  ".cm-kirana-hover td:last-child, .cm-kirana-hover th:last-child": {
    paddingInlineEnd: 0,
  },
  // The resolved list beside the box model: one property a line.
  ".cm-kirana-hover td:has(br)": { lineHeight: 2 },
  ".cm-kirana-hover strong": { fontWeight: 600 },
  ".cm-kirana-hover em": { color: muted },
  ".cm-ts-doc p": { margin: "0 0 0.375rem" },
  ".cm-ts-doc code": {
    fontFamily:
      '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: "11.5px",
  },
  ".cm-ts-doc strong": { fontWeight: 600 },
  ".cm-ts-doc": {
    margin: "0.5rem 0 0",
    maxWidth: "32rem",
    fontFamily: sans,
    fontSize: "12.5px",
    lineHeight: "1.5",
    color: muted,
  },
})

/** GitHub's light and dark syntax colours, paired. */
const github = HighlightStyle.define([
  {
    tag: [tags.comment, tags.lineComment, tags.blockComment],
    color: "light-dark(#6e7781, #8b949e)",
  },
  {
    tag: [
      tags.keyword,
      tags.operatorKeyword,
      tags.modifier,
      tags.controlKeyword,
    ],
    color: "light-dark(#cf222e, #ff7b72)",
  },
  {
    tag: [tags.string, tags.special(tags.string), tags.regexp],
    color: "light-dark(#0a3069, #a5d6ff)",
  },
  {
    tag: [tags.number, tags.bool, tags.null, tags.atom],
    color: "light-dark(#0550ae, #79c0ff)",
  },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
    color: "light-dark(#8250df, #d2a8ff)",
  },
  {
    tag: [tags.typeName, tags.className, tags.namespace],
    color: "light-dark(#953800, #ffa657)",
  },
  {
    tag: [tags.tagName, tags.angleBracket],
    color: "light-dark(#116329, #7ee787)",
  },
  {
    tag: [tags.attributeName, tags.propertyName],
    color: "light-dark(#0550ae, #79c0ff)",
  },
  {
    tag: [tags.definition(tags.variableName)],
    color: "light-dark(#953800, #ffa657)",
  },
  { tag: [tags.operator], color: "light-dark(#cf222e, #ff7b72)" },
  {
    tag: [tags.meta, tags.processingInstruction],
    color: "light-dark(#6e7781, #8b949e)",
  },
  { tag: tags.invalid, color: "light-dark(#82071e, #ffa198)" },
])

export const highlighting = syntaxHighlighting(github)
