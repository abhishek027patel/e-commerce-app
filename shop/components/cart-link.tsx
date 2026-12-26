"use client"
import { ShoppingBag } from "lucide-react"
import Link from "next/link"
import { useCart } from "@/lib/cart"

export function CartLink() {
  const count = Object.values(useCart()).reduce((sum, n) => sum + n, 0)
  return (
    <Link href="/cart" className="relative grid size-11 place-items-center" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}>
      <ShoppingBag className="size-5" aria-hidden />
      {count > 0 && (
        <span key={count} className="bump absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-on-accent" aria-hidden>
          {count}
        </span>
      )}
    </Link>
  )
}
