import { css } from "@kirana-style/core"
import type { Sx } from "@kirana-style/core"
import type { IconSvgElement } from "@hugeicons/react"
import ComputerIcon from "@hugeicons/core-free-icons/ComputerIcon"
import LayoutTwoColumnIcon from "@hugeicons/core-free-icons/LayoutTwoColumnIcon"
import LayoutTwoRowIcon from "@hugeicons/core-free-icons/LayoutTwoRowIcon"
import Link01Icon from "@hugeicons/core-free-icons/Link01Icon"
import Moon02Icon from "@hugeicons/core-free-icons/Moon02Icon"
import SourceCodeIcon from "@hugeicons/core-free-icons/SourceCodeIcon"
import Sun03Icon from "@hugeicons/core-free-icons/Sun03Icon"
import ViewIcon from "@hugeicons/core-free-icons/ViewIcon"

import type { Scheme } from "@/preview/protocol.ts"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/icon.tsx"

import { KiranaMark, Wordmark } from "./brand.tsx"
import { Segment } from "./segment.tsx"
import { breakpoint } from "@/lib/kirana/scales"
import { theme } from "@/lib/kirana/tokens"

export type Layout = "split" | "stacked" | "editor" | "preview"

type Choice<T> = { id: T; label: string; icon: IconSvgElement }

const LAYOUTS: Choice<Layout>[] = [
  { id: "split", label: "Side by side", icon: LayoutTwoColumnIcon },
  { id: "stacked", label: "Stacked", icon: LayoutTwoRowIcon },
  { id: "editor", label: "Code only", icon: SourceCodeIcon },
  { id: "preview", label: "Output only", icon: ViewIcon },
]

const SCHEMES: Choice<Scheme>[] = [
  { id: "light", label: "Light", icon: Sun03Icon },
  { id: "dark", label: "Dark", icon: Moon02Icon },
  { id: "system", label: "System", icon: ComputerIcon },
]

type Props = {
  scheme: Scheme
  onScheme: (scheme: Scheme) => void
  onShare: () => void
  shared: boolean
  layout: Layout
  onLayout: (layout: Layout) => void
}

const styles = {
  header: css({
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    minHeight: "3.75rem",
    paddingInline: { base: "0.75rem", [breakpoint.md]: "1.25rem" },
  }),
  brand: css({
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: theme.foreground,
    textDecorationLine: "none",
  }),
  /** What a narrow screen leaves out of the header: the icons say enough. */
  wide: css({
    display: { base: "none", [breakpoint.sm]: "inline" },
  }),
  spacer: css({ flexGrow: 1 }),
  /** The layouts only where both panes fit; the scheme at every width. */
  layouts: css({
    display: { base: "none", [breakpoint.lg]: "grid" },
  }),
  docs: css({
    display: { base: "none", [breakpoint.sm]: "inline-flex" },
  }),
}

/** A set of icons as one switch, each named by its title and its label. */
function Choices<T extends string>({
  label,
  choices,
  value,
  onChange,
  sx,
}: {
  label: string
  choices: Choice<T>[]
  value: T
  onChange: (value: T) => void
  sx?: Sx
}) {
  return (
    <Segment
      label={label}
      value={value}
      onChange={onChange}
      sx={sx}
      options={choices.map((choice) => ({
        id: choice.id,
        label: choice.label,
        content: <Icon icon={choice.icon} />,
      }))}
    />
  )
}

export function Header({
  scheme,
  onScheme,
  onShare,
  shared,
  layout,
  onLayout,
}: Props) {
  return (
    <header sx={styles.header}>
      <a href="/" aria-label="kirana play, home" sx={styles.brand}>
        <KiranaMark />
        <Wordmark />
      </a>
      <div sx={styles.spacer} />
      <Choices
        label="Layout"
        choices={LAYOUTS}
        value={layout}
        onChange={onLayout}
        sx={styles.layouts}
      />
      <Choices
        label="Colour scheme"
        choices={SCHEMES}
        value={scheme}
        onChange={onScheme}
      />
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={
          <a
            href="https://kirana.style/docs"
            target="_blank"
            rel="noreferrer"
          />
        }
        sx={styles.docs}
      >
        Docs
      </Button>
      <Button
        size="sm"
        aria-label={shared ? "Link copied" : "Share"}
        onClick={onShare}
      >
        <Icon icon={Link01Icon} />
        <span sx={styles.wide}>{shared ? "Link copied" : "Share"}</span>
      </Button>
    </header>
  )
}
