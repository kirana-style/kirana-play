import { defineConfig } from "cf/config"

// The playground, which the `play` Worker serves. Built by `vp build` (the Cloudflare plugin writes
// the Worker and its static assets to `.cloudflare/output`) and deployed with
// `cf deploy --prebuilt` by .github/workflows/site.yml. It answers at https://play.kirana.style.
export default defineConfig({
  worker: {
    name: "play",
    compatibilityDate: "2026-10-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    observability: {
      enabled: true,
    },
    // The deploy makes the domain's DNS record and its certificate.
    domains: ["play.kirana.style"],
    // The workers.dev address stays: the pull requests' previews are versions under it. Search
    // engines are kept off it (`public/_headers`, `src/headers.ts`).
    workersDev: true,
  },
})
