import type { Metadata } from "next"
import "@fontsource-variable/instrument-sans"
import "@fontsource-variable/space-grotesk"
import "@fontsource-variable/fraunces"
import "@fontsource-variable/newsreader"
import "@fontsource-variable/baloo-2"
import "@fontsource-variable/bodoni-moda"
import "@fontsource/chakra-petch/700.css"
import "@fontsource/italiana"
import "@fontsource/barlow-condensed/700.css"
import "@fontsource/saira-condensed/600.css"
import "./globals.css"
import { getHome } from "@/lib/content/store"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { storeName, intro } = await getHome()
  return { title: { default: storeName, template: `%s | ${storeName}` }, description: intro }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  )
}
