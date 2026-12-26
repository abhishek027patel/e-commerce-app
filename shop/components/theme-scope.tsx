import type { ReactNode } from "react"
import { themeVars } from "@/lib/content/theme"
import type { Theme } from "@/lib/content/types"

/** Everything inside takes on this theme. Scopes can be nested. */
export function ThemeScope({ theme, className = "", children }: { theme: Theme; className?: string; children: ReactNode }) {
  return (
    <div className={`theme ${className}`} style={themeVars(theme)}>
      {children}
    </div>
  )
}
