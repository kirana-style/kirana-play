import { defineConfig } from "@kirana-style/core/config"

import { installConfig } from "./src/lib/kirana/kirana.ts"

// The playground's own pages. The projects people type into the playground are compiled in the
// browser with their own configuration, never with this one.
export default defineConfig({
  // What Kirana UI's components tell Kirana about Kirana Primitives, and the reset underneath.
  ...installConfig,
  // The components in src/components/ui come from Kirana UI's registry (`kirana-style ui add`), in
  // one design: the brand's paper and ink replace its base colour (src/lib/kirana/paper.ts).
  ui: {
    framework: "react",
    base: "kirana",
    iconLibrary: "hugeicons",
    design: {
      style: "nova",
      baseColor: "neutral",
      theme: "neutral",
      chartColor: "neutral",
      radius: "default",
      menuColor: "default-translucent",
      menuAccent: "subtle",
    },
    // Until ui.kirana.style is served, the registry answers at its Worker's own address.
    registries: {
      "@kirana": "https://ui.kirana-style.workers.dev/r/{name}.json",
    },
  },
  // The Workers runtime's own modules, which the server code imports.
  externals: ["cloudflare:"],
})
