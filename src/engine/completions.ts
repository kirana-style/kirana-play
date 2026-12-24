import type { KiranaCompletion, Place } from "./protocol.ts"

/** A completion item from Kirana's language server, as much of it as the editor reads. */
export type LspCompletion = {
  label: string
  detail?: string
  /** On an item whose detail is the CSS it stands for: a token, a utility (0.4.10 and later). */
  labelDetails?: { description?: string }
  /** On a colour token, its value in hex. */
  documentation?: string | { value: string }
  kind?: number
  sortText?: string
  insertTextFormat?: number
  textEdit?: { range: { start: Place; end: Place }; newText: string }
}

/** LSP's item kinds for a value and a colour. */
const VALUE_KINDS = new Set([12, 16])

const HEX = /^#[\da-f]{3,8}$/i

/**
 * The items the editor adds to TypeScript's list. A property's keywords are
 * left out, since csstype gives TypeScript the same; an item that stands for
 * CSS written elsewhere (a token with its value, a utility) is the server's
 * alone, whatever its kind.
 */
export function kiranaItems(
  items: readonly LspCompletion[]
): KiranaCompletion[] {
  return items.flatMap((item): KiranaCompletion[] => {
    if (!item.textEdit) return []
    if (!item.labelDetails && VALUE_KINDS.has(item.kind ?? 0)) return []
    const hex = item.documentation
    return [
      {
        label: item.label,
        detail: item.detail,
        kind: item.kind,
        sortText: item.sortText,
        colour: typeof hex === "string" && HEX.test(hex) ? hex : undefined,
        from: item.textEdit.range.start,
        to: item.textEdit.range.end,
        insert: item.textEdit.newText,
        snippet: item.insertTextFormat === 2,
      },
    ]
  })
}
