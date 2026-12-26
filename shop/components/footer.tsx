import Link from "next/link"
import type { Category } from "@/lib/content/types"

export function Footer({ storeName, categories }: { storeName: string; categories: Category[] }) {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-[90rem] gap-10 px-4 py-14 lg:grid-cols-[1fr_2fr] lg:px-8">
        <div>
          <p className="text-xl font-bold tracking-tight">{storeName}</p>
          <p className="mt-3 max-w-xs text-sm text-quiet">A portfolio project. Products and prices are samples, and nothing is for sale.</p>
          <Link href="/admin" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">Admin sign in</Link>
        </div>
        <nav aria-label="Categories">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            {categories.map((c) => (
              <li key={c.slug}><Link href={`/category/${c.slug}`} className="hover:underline">{c.name}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
