"use client"
import { useEffect, useState } from "react"
import { setQuantity, useCart } from "@/lib/cart"

export function AddToCart({ slug, stock }: { slug: string; stock: number }) {
  const inCart = useCart()[slug] ?? 0
  const [added, setAdded] = useState(0)

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(0), 1600)
    return () => clearTimeout(timer)
  }, [added])

  if (stock === 0) return <button className="button w-full sm:w-auto" disabled>Out of stock</button>
  const full = inCart >= stock
  return (
    <div>
      <button
        className="button w-full sm:min-w-52 sm:w-auto"
        disabled={full && !added}
        onClick={() => {
          if (full) return
          setQuantity(slug, inCart + 1)
          setAdded(Date.now())
        }}
      >
        {added ? "Added to cart" : full ? "All stock is in your cart" : "Add to cart"}
      </button>
      <p className="mt-3 text-sm text-quiet" role="status">{inCart > 0 ? `${inCart} in your cart` : ""}</p>
    </div>
  )
}
