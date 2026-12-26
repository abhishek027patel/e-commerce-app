import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CategoryHero } from "@/components/category-hero"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { SharedPhoto } from "@/components/shared-photo"
import { SubcategoryTiles } from "@/components/subcategory-tiles"
import { ThemeScope } from "@/components/theme-scope"
import { StockNote } from "@/components/product-card"
import { getCategories, getHome } from "@/lib/content/store"
import { findProducts, formatPrice } from "@/lib/products"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const category = (await getCategories()).find((c) => c.slug === slug)
  return category ? { title: category.name, description: category.description } : {}
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params
  const [home, categories] = await Promise.all([getHome(), getCategories()])
  const category = categories.find((c) => c.slug === slug) ?? notFound()
  const products = findProducts({ category: slug })
  const all = `/category/${slug}/products`

  return (
    <ThemeScope theme={category.theme} className="min-h-svh">
      <Header storeName={home.storeName} />
      <main>
        <CategoryHero
          category={category}
          frame={(photo) => <SharedPhoto name={`category-${slug}`}>{photo}</SharedPhoto>}
          action={products.length > 0 && <Link href={all} className="button">See all {products.length} products</Link>}
        />
        <div className="mx-auto max-w-[90rem] px-4 pb-20 pt-12 lg:px-8 lg:pb-28">
          {category.subcategories.length > 0 && <SubcategoryTiles category={category} />}
          {products.length > 0 ? (
            <section className="mt-20 grid gap-8 lg:grid-cols-[1fr_2fr]">
              <h2 className="display size-section">On the shelf now</h2>
              <ul className="border-t">
                {products.slice(0, 8).map((p) => (
                  <li key={p.slug} className="border-b">
                    <Link href={`/product/${p.slug}`} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-4 hover:text-accent">
                      <span className="text-lg font-medium">{p.name}</span>
                      <span className="font-semibold">{formatPrice(p.price)}</span>
                      <StockNote stock={p.stock} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <p className="mt-12 text-lg text-quiet">Products for this shop have not been added yet.</p>
          )}
        </div>
      </main>
      <Footer storeName={home.storeName} categories={categories} />
    </ThemeScope>
  )
}
