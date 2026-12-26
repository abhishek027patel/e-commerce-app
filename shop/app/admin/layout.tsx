import type { Metadata } from "next"
import { ThemeScope } from "@/components/theme-scope"
import type { Theme } from "@/lib/content/types"

export const metadata: Metadata = { title: "Admin", robots: { index: false } }

/** Fixed on purpose: a bad store theme must never make the admin panel unreadable. */
const adminTheme: Theme = {
  background: "#ffffff", surface: "#eef0f4", foreground: "#1b1f29", accent: "#1d56c9",
  font: "instrument", corners: "soft", layout: "spotlight", motion: "standard",
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <ThemeScope theme={adminTheme} className="min-h-svh">{children}</ThemeScope>
}
