import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { ProductResults, readSearch } from "@/components/product-results"
import { ThemeScope } from "@/components/theme-scope"
import { getCategories, getHome } from "@/lib/content/store"
import { findProducts } from "@/lib/products"

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const category = (await getCategories()).find((c) => c.slug === slug)
  return category ? { title: `${category.name} products` } : {}
}

export default async function CategoryProducts({ params, searchParams }: Props) {
  const { slug } = await params
  const search = readSearch(await searchParams)
  const [home, categories] = await Promise.all([getHome(), getCategories()])
  const category = categories.find((c) => c.slug === slug) ?? notFound()
  const section = category.subcategories.find((s) => s.id === search.section)
  const products = findProducts({
    category: slug, subcategory: section?.id, sort: search.sort, maxPrice: Number(search.max) || undefined, inStock: search.stock === "1",
  })

  return (
    <ThemeScope theme={category.theme} className="min-h-svh">
      <Header storeName={home.storeName} />
      <main className="mx-auto max-w-[90rem] px-4 pb-24 pt-10 lg:px-8">
        <Link href={`/category/${slug}`} className="font-medium text-accent underline underline-offset-4">{category.name}</Link>
        <h1 className="display size-page mb-8 mt-3">{section?.name ?? "All products"}</h1>
        <ProductResults products={products} categories={categories} search={search} sections={category.subcategories} reset={`/category/${slug}/products`} />
      </main>
      <Footer storeName={home.storeName} categories={categories} />
    </ThemeScope>
  )
}
