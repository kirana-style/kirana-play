import core from "@kirana-style/core/package.json" with { type: "json" }

/**
 * The Kirana release the playground opens with: the one it is built with, moved
 * by hand with every `@kirana-style/*` package the day a release is out.
 */
export const DEFAULT_VERSION: string = core.version
