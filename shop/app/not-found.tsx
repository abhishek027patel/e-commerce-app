import Link from "next/link"
import { ThemeScope } from "@/components/theme-scope"
import { getHome } from "@/lib/content/store"

export default async function NotFound() {
  const home = await getHome()
  return (
    <ThemeScope theme={home.theme} className="grid min-h-svh place-items-center px-4 text-center">
      <main>
        <h1 className="display size-page">This page is not here</h1>
        <p className="mt-4 text-lg text-quiet">It may have moved, or the address may be wrong.</p>
        <Link href="/" className="button mt-8">Go to the homepage</Link>
      </main>
    </ThemeScope>
  )
}
