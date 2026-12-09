/**
 * The design system's colours as the brand's page: a plain white by day and near black by night,
 * cool neutrals (hue 270, chroma at most 0.006) instead of shadcn's pure greys, the values
 * kirana.style's own kit reads. `muted`, `card` and `accent` are its mist, the quiet fill of a
 * tile; the ring is the brand's blue. They replace the `neutral` base colour
 * `kirana-style ui init` installed; the keys are the same.
 */
export const paper = {
  background: "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))",
  foreground: "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  card: "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))",
  cardForeground: "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  popover: "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))",
  popoverForeground: "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  muted: "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))",
  mutedForeground: "light-dark(oklch(0.47 0.006 270), oklch(0.72 0.006 270))",
  accent: "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))",
  accentForeground: "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  destructive:
    "light-dark(oklch(0.577 0.245 27.325), oklch(0.704 0.191 22.216))",
  border: "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))",
  input: "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))",
  ring: "light-dark(oklch(0.52 0.21 268), oklch(0.76 0.13 266))",
  sidebar: "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))",
  sidebarForeground: "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  sidebarAccent: "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))",
  sidebarAccentForeground:
    "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  sidebarBorder: "light-dark(oklch(0.19 0.006 270 / 0.09), oklch(1 0 0 / 0.1))",
  sidebarRing: "light-dark(oklch(0.52 0.21 268), oklch(0.76 0.13 266))",
  primary: "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  primaryForeground:
    "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))",
  secondary: "light-dark(oklch(0.965 0.002 270), oklch(0.2 0.005 270))",
  secondaryForeground:
    "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  sidebarPrimary: "light-dark(oklch(0.19 0.006 270), oklch(0.96 0.002 270))",
  sidebarPrimaryForeground:
    "light-dark(oklch(0.995 0.001 270), oklch(0.155 0.004 270))",
  chart1: "oklch(0.87 0 0)",
  chart2: "oklch(0.556 0 0)",
  chart3: "oklch(0.439 0 0)",
  chart4: "oklch(0.371 0 0)",
  chart5: "oklch(0.269 0 0)",
} as const
