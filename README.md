# Kirana Play

The playground for [Kirana](https://kirana.style): type a component and read the CSS the compiler
writes for it, compiled in your browser by the released engine, at
[play.kirana.style](https://play.kirana.style).

- **A project, not a snippet:** components, tokens and `kirana.config.ts` in their own files,
  importing each other as on disk.
- **What the compiler says:** the stylesheet by layer with its size, each module as Kirana rewrites
  it, both also as a production build ships them (dense class names, the stylesheet minified, unused
  tokens left out), and the diagnostics in the gutter and under the editor, with a quick fix where
  Kirana has one (`width: 5` → `"5px"`, a misspelt property or keyword).
- **TypeScript in the editor:** completion as you type, hover types and errors, from TypeScript 6 in
  a worker, with React's types and Kirana's own, so `color.` lists your tokens and `display: "` its
  values.
- **Kirana's language server in the editor:** the summary of what an element receives after `sx={…}`,
  each `css()` and `recipe()`'s counts above it, the resolved properties on hover, a swatch beside
  each colour, and completions for condition keys (`":hover"`, `"@media (…)"`) and `select.`.
- **A live preview**, in a sandboxed frame.
- **Any release** of Kirana with a browser engine, chosen in the footer.
- **Share** (or Ctrl+S, Cmd+S) puts the whole project in the link's fragment: nothing is stored on a
  server.

## Running it

[Bun](https://bun.sh) and Node.js 22.23, 24.22 or 26.12 (what `cf`, Cloudflare's tool, asks for), or later;
`vp` (Vite+) comes with `bun install`.

```bash
bun install
vp dev                 # http://localhost:3004
vp check               # format, lint, types
vp test                # unit tests
vp run prepush         # check, tests, then build: what CI runs
```

The browser test runs on the built Worker:

```bash
vp run build && vp preview --port 8787 &
bun scripts/e2e.ts
```

To try a Kirana build that is not on npm yet, serve its packed `@kirana-style/compiler-browser`
(the unpacked tarball, with any static server) and point the engine proxy at it in `.dev.vars`,
which git ignores:

```bash
KIRANA_ENGINE_URL=http://127.0.0.1:4555/
```

## How it is built

```
page ──► engine worker ──► /engine/<version>/compiler.js (Kirana's WebAssembly engine)
  │        the project in its in-memory file system; Kirana's output, then Sucrase
  └────► preview frame (sandboxed, opaque origin)
           evaluates kirana.config.ts, runs the modules, renders app.tsx
```

| Path                   | What it is                                                                                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/`          | The playground page (client only) and the `/engine/*` route                                                                                               |
| `src/playground/`      | The interface: files, editor pane, output pane, problems, header and footer                                                                               |
| `src/components/`      | Kirana UI's components on Kirana Primitives (`ui/`, from `ui add`), the icon, the switch, the copy mark                                                   |
| `src/lib/kirana/`      | Their design system as `kirana-style ui init` installed it, in the brand's paper and ink                                                                  |
| `src/theme/`           | The faces, the playground's own tokens, and the fields of colour over the output                                                                          |
| `src/editor/`          | CodeMirror, its theme and Kirana's diagnostics as lint marks                                                                                              |
| `src/language/`        | The editor's TypeScript: a language service in a worker over the project and its types                                                                    |
| `src/engine/`          | The engine worker and its client; the proxy that serves each version's files from npm                                                                     |
| `src/preview/`         | The preview frame's document, its script and its small CommonJS module system                                                                             |
| `src/site.ts`          | The address, and the title, description and card a shared link shows                                                                                      |
| `src/headers.ts`       | Every answer's headers (cross-origin isolation, security), which `src/start.ts` puts on the Worker's own                                                  |
| `public/`              | The same headers for the static files (`_headers`, with CORS for the frame's script), the icons, the sitemap and the share card (`scripts/share-card.ts`) |
| `vite.config.ts`       | The app's Vite setup (Cloudflare, Kirana, TanStack Start, React), the tasks, format and lint                                                              |
| `kirana.config.ts`     | Kirana's configuration for the playground's own pages                                                                                                     |
| `cloudflare.config.ts` | The Cloudflare Worker `play`, built into `.cloudflare/output` and deployed with `cf deploy --prebuilt`                                                    |

- **The engine** is `@kirana-style/compiler-browser` at the version picked, fetched by the Worker
  from npm and served from this origin: the page is cross-origin isolated, which the engine's
  threads need, so nothing may come from another origin. The version it opens with is the one of
  `@kirana-style/*` in `package.json`.
- **A project's code never runs on this origin.** The configuration and the modules run in a frame
  sandboxed without `allow-same-origin`, which gives it an opaque origin.
- **Styling is Kirana**, except CodeMirror's own parts, which CodeMirror's theme extension styles
  (`src/editor/theme.ts`) with the brand's `light-dark()` pairs.

The compiler itself lives in [kirana-style/kirana](https://github.com/kirana-style/kirana).

## License

[MIT](LICENSE)
