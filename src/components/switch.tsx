/**
 * The brand's switch over the design system's tabs: every choice between a few views (the output's
 * Preview, CSS and Compiled) is drawn as a quiet track with the chosen position a plate of the
 * page's white in it. It is the tabs underneath, so the keyboard and the roles are theirs.
 */
import { css } from "@kirana-style/core"

import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Sx } from "@/lib/kirana/sx"
import { theme } from "@/lib/kirana/tokens"

const styles = {
  list: css({
    height: { "*": null, base: "auto" },
    gap: "2px",
    padding: "3px",
    borderRadius: { "*": null, base: "0.625rem" },
    backgroundColor: { "*": null, base: theme.muted },
  }),
  tab: css({
    flex: "none",
    height: { "*": null, base: "1.75rem" },
    paddingInline: { "*": null, base: "0.625rem" },
    paddingBlock: 0,
    borderRadius: { "*": null, base: "0.4375rem" },
    borderColor: { "*": null, base: "transparent" },
    backgroundColor: {
      "*": null,
      base: "transparent",
      "[data-active]": theme.background,
    },
    boxShadow: {
      "*": null,
      base: "none",
      ":focus-visible": `0 0 0 2px ${theme.ring}`,
    },
    fontSize: "0.8125rem",
    // The design system's line under the chosen tab is not drawn: the plate says it.
    "::after": { display: "none" },
  }),
}

export function SwitchList({
  sx,
  ...props
}: Omit<React.ComponentProps<typeof TabsList>, "variant">) {
  return <TabsList {...props} sx={[styles.list, sx as Sx]} />
}

export function SwitchTab({
  sx,
  ...props
}: React.ComponentProps<typeof TabsTrigger>) {
  return <TabsTrigger {...props} sx={[styles.tab, sx as Sx]} />
}
