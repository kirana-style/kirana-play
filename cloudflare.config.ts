import { defineConfig } from "cf/config"

// The playground, which the `play` Worker serves. Built by `vp build` (the Cloudflare plugin writes
// the Worker and its static assets to `.cloudflare/output`) and deployed with
// `cf deploy --prebuilt` by .github/workflows/site.yml. Until the custom domain is added it is
// served at https://play.kirana-style.workers.dev.
export default defineConfig({
  worker: {
    name: "play",
    compatibilityDate: "2026-10-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    observability: {
      enabled: true,
    },
    // The custom domain, once the playground should answer at play.kirana.style (the kirana.style
    // zone is on this Cloudflare account already). With a domain, the workers.dev address goes off
    // unless `workersDev: true` keeps it.
    // domains: ["play.kirana.style"],
  },
})
