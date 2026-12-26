import type { Category } from "@/lib/content/types"
import { SORTS, type Product } from "@/lib/products"
import { ProductCard } from "./product-card"

export interface Search {
  q?: string
  section?: string
  sort?: string
  max?: string
  stock?: string
}

type RawSearch = Record<string, string | string[] | undefined>

/** A query value can arrive as a list if someone repeats it in the address. */
export function readSearch(raw: RawSearch): Search {
  const one = (key: string) => {
    const value = raw[key]
    return (Array.isArray(value) ? value[0] : value)?.slice(0, 80)
  }
  return { q: one("q"), section: one("section"), sort: one("sort"), max: one("max"), stock: one("stock") }
}

/** Filters are a plain form, so they live in the address: links can be shared and Back works. */
export function ProductResults({ products, categories, search, sections, reset }: {
  products: Product[]
  categories: Category[]
  search: Search
  sections?: Category["subcategories"]
  reset: string
}) {
  return (
    <>
      <form className="flex flex-wrap items-end gap-4 border-y py-5">
        {search.q && <input type="hidden" name="q" value={search.q} />}
        {sections && sections.length > 0 && (
          <label className="text-sm font-medium">Section
            <select name="section" defaultValue={search.section ?? ""} className="field mt-1.5 block">
              <option value="">All sections</option>
              {sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
        )}
        <label className="text-sm font-medium">Sort by
          <select name="sort" defaultValue={search.sort ?? "featured"} className="field mt-1.5 block">
            {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Highest price (₹)
          <input name="max" type="number" min="0" inputMode="numeric" defaultValue={search.max} placeholder="Any" className="field mt-1.5 block w-36 placeholder:text-quiet" />
        </label>
        <label className="flex min-h-11 items-center gap-2.5 text-sm font-medium">
          <input name="stock" type="checkbox" value="1" defaultChecked={search.stock === "1"} className="size-5 accent-(--accent)" /> In stock only
        </label>
        <button className="button">Show results</button>
      </form>
      <p className="py-6 text-quiet">{products.length} {products.length === 1 ? "product" : "products"}</p>
      {products.length ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {products.map((p) => <li key={p.slug}><ProductCard product={p} category={categories.find((c) => c.slug === p.category)} /></li>)}
        </ul>
      ) : (
        <div className="tone rounded-theme px-6 py-16 text-center">
          <p className="display size-section">Nothing matches that</p>
          <p className="mt-3 text-quiet">Try a different word or a higher price.</p>
          <a href={reset} className="button mt-6">Clear filters</a>
        </div>
      )}
    </>
  )
}
