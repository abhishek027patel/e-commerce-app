import Link from "next/link"
import type { Category } from "@/lib/content/types"
import { formatPrice, type Product } from "@/lib/products"
import { Photo } from "./photo"
import { SharedPhoto } from "./shared-photo"

export const productPhoto = (product: Product, category?: Category) =>
  category?.subcategories.find((s) => s.id === product.subcategory)?.image ?? category?.image ?? ""

export function ProductCard({ product, category }: { product: Product; category?: Category }) {
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <span className="tone block aspect-[4/5] overflow-hidden rounded-theme">
        <SharedPhoto name={`product-${product.slug}`}>
          <Photo
            src={productPhoto(product, category)}
            alt=""
            sizes="(min-width: 64rem) 23vw, 50vw"
            className="size-full object-cover transition duration-(--speed) group-hover:brightness-[0.72]"
          />
        </SharedPhoto>
      </span>
      <span className="mt-3 block font-medium leading-snug group-hover:underline">{product.name}</span>
      <span className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-semibold">{formatPrice(product.price)}</span>
        <StockNote stock={product.stock} />
      </span>
    </Link>
  )
}

export function StockNote({ stock }: { stock: number }) {
  if (stock === 0) return <span className="text-sm text-quiet">Out of stock</span>
  return stock <= 5 ? <span className="text-sm font-medium text-accent">Only {stock} left</span> : null
}
