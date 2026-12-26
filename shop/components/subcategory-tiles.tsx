import Link from "next/link"
import type { Category } from "@/lib/content/types"
import { Photo } from "./photo"

export function SubcategoryTiles({ category }: { category: Category }) {
  const { subcategories: items, slug } = category
  const columns = items.length % 3 === 0 ? "lg:grid-cols-3" : items.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${columns}`}>
      {items.map((s) => (
        <li key={s.id}>
          <Link href={`/category/${slug}/products?section=${s.id}`} className="tile h-72 lg:h-96">
            <Photo src={s.image} alt="" sizes="(min-width: 64rem) 30vw, (min-width: 40rem) 50vw, 100vw" />
            <span className="tile-text">
              <span className="display size-card block">{s.name}</span>
              <span className="mt-1.5 block text-[0.95rem]">{s.description}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
