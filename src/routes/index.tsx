import { lazy, Suspense } from "react"
import { createFileRoute } from "@tanstack/react-router"

import { CARD, DESCRIPTION, SITE, TITLE } from "@/site.ts"

// Client only: the editor, the engine worker and the preview frame are all
// browser things, and the project comes from the link's fragment, which the
// server never sees. The server build leaves the playground out entirely:
// Vite emits the workers of every module a build includes, so including it
// would put TypeScript and the engine's worker into the deployed Worker.
const Playground = import.meta.env.SSR
  ? () => null
  : lazy(() =>
      import("@/playground/playground.tsx").then((module) => ({
        default: module.Playground,
      }))
    )

// The engine starts with the page, ahead of the playground's code that will use
// it (`src/engine/warm.ts`). In the browser only, as the playground is.
if (!import.meta.env.SSR) void import("@/engine/warm.ts")

export const Route = createFileRoute("/")({
  ssr: false,
  // The one page: a shared project is in the link's fragment, so every link is this address.
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:site_name", content: "Kirana Play" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: `${SITE}/` },
      { property: "og:image", content: `${SITE}/share.jpg` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: `${CARD.words} ${CARD.more}` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/` }],
  }),
  component: () => (
    <Suspense>
      <Playground />
    </Suspense>
  ),
})
