"use client"
import Link from "next/link"
import { setQuantity, useCart } from "@/lib/cart"
import type { Category } from "@/lib/content/types"
import { formatPrice, getProduct } from "@/lib/products"
import { Photo } from "./photo"
import { productPhoto } from "./product-card"

export function CartView({ categories }: { categories: Category[] }) {
  // Prices and stock always come from the catalogue, never from what the browser saved.
  const lines = Object.entries(useCart()).flatMap(([slug, quantity]) => {
    const product = getProduct(slug)
    const category = categories.find((c) => c.slug === product?.category)
    return product && category && product.stock > 0 ? [{ product, category, quantity: Math.min(quantity, product.stock) }] : []
  })
  const total = lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0)

  if (!lines.length) {
    return (
      <div className="tone rounded-theme px-6 py-20 text-center">
        <p className="display size-section">Your cart is empty</p>
        <Link href="/shop" className="button mt-7">Browse products</Link>
      </div>
    )
  }
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[2fr_1fr] lg:gap-16">
      <ul className="border-t">
        {lines.map(({ product, category, quantity }) => (
          <li key={product.slug} className="grid grid-cols-[5.5rem_1fr] gap-x-5 border-b py-5 sm:grid-cols-[5.5rem_1fr_auto_7rem] sm:items-center">
            <Photo src={productPhoto(product, category)} alt="" sizes="88px" className="size-22 rounded-theme object-cover" />
            <div>
              <Link href={`/product/${product.slug}`} className="font-medium hover:underline">{product.name}</Link>
              <p className="mt-1 text-sm text-quiet">{formatPrice(product.price)} each</p>
            </div>
            <div className="col-start-2 mt-3 flex items-center sm:col-start-3 sm:mt-0" role="group" aria-label={`Quantity of ${product.name}`}>
              <button className="size-11 text-xl" aria-label="One fewer" onClick={() => setQuantity(product.slug, quantity - 1)}>−</button>
              <span className="w-7 text-center font-medium" aria-live="polite">{quantity}</span>
              <button className="size-11 text-xl disabled:opacity-35" aria-label="One more" disabled={quantity >= product.stock} onClick={() => setQuantity(product.slug, quantity + 1)}>+</button>
              <button className="ml-3 text-sm underline underline-offset-4" onClick={() => setQuantity(product.slug, 0)}>Remove</button>
            </div>
            <p className="col-start-2 mt-2 font-semibold sm:col-start-4 sm:mt-0 sm:text-right">{formatPrice(product.price * quantity)}</p>
          </li>
        ))}
      </ul>
      <div className="tone rounded-theme p-6">
        <p className="flex items-baseline justify-between text-lg font-semibold"><span>Total</span><span className="text-2xl">{formatPrice(total)}</span></p>
        <p className="mt-1 text-sm text-quiet">Prices include GST</p>
        <button className="button mt-6 w-full" disabled>Checkout is not open yet</button>
        <p className="mt-3 text-sm text-quiet">Checkout opens when accounts and payments are connected.</p>
      </div>
    </div>
  )
}
