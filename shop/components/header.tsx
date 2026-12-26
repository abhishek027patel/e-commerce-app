import { Search } from "lucide-react"
import Link from "next/link"
import { CartLink } from "./cart-link"

export function Header({ storeName, query = "" }: { storeName: string; query?: string }) {
  return (
    <header className="relative z-10 border-b">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-4 px-4 sm:gap-8 lg:px-8">
        <Link href="/" className="shrink-0 text-xl font-bold tracking-tight">{storeName}</Link>
        <Link href="/shop" className="hidden font-medium sm:block">All products</Link>
        <form action="/shop" className="relative ml-auto w-full max-w-72" role="search">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-quiet" aria-hidden />
          <input type="search" name="q" defaultValue={query} aria-label="Search products" placeholder="Search products" className="field pl-9 placeholder:text-quiet" />
        </form>
        <CartLink />
      </div>
    </header>
  )
}
