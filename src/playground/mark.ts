/**
 * The petal K's drawing, in the brand's blue (the Ocean set: cyan, blue and
 * indigo, a gradient a part), shared by the header's mark (`brand.tsx`) and the
 * icon the editor's hover card shows (`MARK_URI`).
 */
export type Part = "stem" | "leg" | "arm"

/** The three parts, in the order they are painted: the arm lies over the stem and the leg's tip. */
export const PARTS: { part: Part; d: string }[] = [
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
export const GRADIENTS: Record<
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

/**
 * The mark as a standalone SVG file, `size` pixels square (the mark centred on
 * a 21.5u square, as the favicon sets it), its gradients' ids prefixed by `id`.
 */
export function markSvg(size: number, id = "kirana"): string {
  const defs = PARTS.map(({ part }) => {
    const g = GRADIENTS[part]
    return `<linearGradient id="${id}-${part}" gradientUnits="userSpaceOnUse" x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}"><stop offset="0" stop-color="${g.from}"/><stop offset="1" stop-color="${g.to}"/></linearGradient>`
  }).join("")
  const paths = PARTS.map(({ part, d }) =>
    part === "stem"
      ? `<path d="${d}" fill="url(#${id}-${part})" stroke="url(#${id}-${part})" stroke-width="0.2" stroke-linejoin="round"/>`
      : `<path d="${d}" fill="url(#${id}-${part})"/>`
  ).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-2.75 0 21.5 21.5"><defs>${defs}</defs>${paths}</svg>`
}

/**
 * The mark as a data URI. The language server's hover card opens with its own
 * icon (`![Kirana](…)`), built into each engine: engines up to 0.4.6 carry the
 * old three-colour mark, so the editor shows this one in its place, whichever
 * engine answered. 14 px, the size the server draws its own at.
 */
export const MARK_URI = `data:image/svg+xml;base64,${btoa(markSvg(14))}`
