/**
 * The design system's colours as Kirana's paper and ink: warm neutrals (hue 70 to 85, chroma at
 * most 0.014) instead of shadcn's pure greys, the values kirana.style's own kit reads. They
 * replace the `neutral` base colour `kirana-style ui init` installed; the keys are the same.
 */
export const paper = {
  background: "light-dark(oklch(0.988 0.004 85), oklch(0.165 0.008 70))",
  foreground: "light-dark(oklch(0.2 0.012 70), oklch(0.965 0.006 85))",
  card: "light-dark(oklch(0.997 0.002 85), oklch(0.2 0.009 70))",
  cardForeground: "light-dark(oklch(0.2 0.012 70), oklch(0.965 0.006 85))",
  popover: "light-dark(oklch(0.997 0.002 85), oklch(0.2 0.009 70))",
  popoverForeground: "light-dark(oklch(0.2 0.012 70), oklch(0.965 0.006 85))",
  muted: "light-dark(oklch(0.962 0.007 85), oklch(0.25 0.01 70))",
  mutedForeground: "light-dark(oklch(0.5 0.014 70), oklch(0.72 0.012 80))",
  accent: "light-dark(oklch(0.962 0.007 85), oklch(0.25 0.01 70))",
  accentForeground: "light-dark(oklch(0.2 0.012 70), oklch(0.965 0.006 85))",
  destructive:
    "light-dark(oklch(0.577 0.245 27.325), oklch(0.704 0.191 22.216))",
  border: "light-dark(oklch(0.912 0.01 80), oklch(0.97 0.01 85 / 10%))",
  input: "light-dark(oklch(0.9 0.01 80), oklch(0.97 0.01 85 / 15%))",
  ring: "light-dark(oklch(0.68 0.012 75), oklch(0.56 0.01 75))",
  sidebar: "light-dark(oklch(0.98 0.005 85), oklch(0.2 0.009 70))",
  sidebarForeground: "light-dark(oklch(0.2 0.012 70), oklch(0.965 0.006 85))",
  sidebarAccent: "light-dark(oklch(0.962 0.007 85), oklch(0.25 0.01 70))",
  sidebarAccentForeground:
    "light-dark(oklch(0.2 0.012 70), oklch(0.965 0.006 85))",
  sidebarBorder: "light-dark(oklch(0.912 0.01 80), oklch(0.97 0.01 85 / 10%))",
  sidebarRing: "light-dark(oklch(0.68 0.012 75), oklch(0.56 0.01 75))",
  primary: "light-dark(oklch(0.2 0.012 70), oklch(0.955 0.006 85))",
  primaryForeground: "light-dark(oklch(0.988 0.004 85), oklch(0.2 0.012 70))",
  secondary: "light-dark(oklch(0.962 0.007 85), oklch(0.25 0.01 70))",
  secondaryForeground: "light-dark(oklch(0.2 0.012 70), oklch(0.965 0.006 85))",
  sidebarPrimary: "light-dark(oklch(0.2 0.012 70), oklch(0.955 0.006 85))",
  sidebarPrimaryForeground:
    "light-dark(oklch(0.988 0.004 85), oklch(0.2 0.012 70))",
  chart1: "oklch(0.87 0 0)",
  chart2: "oklch(0.556 0 0)",
  chart3: "oklch(0.439 0 0)",
  chart4: "oklch(0.371 0 0)",
  chart5: "oklch(0.269 0 0)",
} as const
