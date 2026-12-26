import type { Metadata } from "next"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { ProductResults, readSearch } from "@/components/product-results"
import { ThemeScope } from "@/components/theme-scope"
import { getCategories, getHome } from "@/lib/content/store"
import { findProducts } from "@/lib/products"

export const metadata: Metadata = { title: "All products" }

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const search = readSearch(await searchParams)
  const [home, categories] = await Promise.all([getHome(), getCategories()])
  const visible = new Set(categories.map((c) => c.slug))
  const products = findProducts({
    query: search.q, sort: search.sort, maxPrice: Number(search.max) || undefined, inStock: search.stock === "1",
  }).filter((p) => visible.has(p.category))

  return (
    <ThemeScope theme={home.theme} className="min-h-svh">
      <Header storeName={home.storeName} query={search.q} />
      <main className="mx-auto max-w-[90rem] px-4 pb-24 pt-12 lg:px-8">
        <h1 className="display size-page mb-8 break-words">{search.q ? `Results for “${search.q}”` : "All products"}</h1>
        <ProductResults products={products} categories={categories} search={search} reset="/shop" />
      </main>
      <Footer storeName={home.storeName} categories={categories} />
    </ThemeScope>
  )
}
