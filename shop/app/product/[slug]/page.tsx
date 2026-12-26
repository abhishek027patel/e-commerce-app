import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AddToCart } from "@/components/add-to-cart"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { Photo } from "@/components/photo"
import { ProductCard, productPhoto, StockNote } from "@/components/product-card"
import { SharedPhoto } from "@/components/shared-photo"
import { ThemeScope } from "@/components/theme-scope"
import { getCategories, getHome } from "@/lib/content/store"
import { findProducts, formatPrice, getProduct } from "@/lib/products"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).slug)
  return product ? { title: product.name } : {}
}

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).slug) ?? notFound()
  const [home, categories] = await Promise.all([getHome(), getCategories()])
  const category = categories.find((c) => c.slug === product.category) ?? notFound()
  const section = category.subcategories.find((s) => s.id === product.subcategory)
  const related = findProducts({ category: category.slug }).filter((p) => p.subcategory !== product.subcategory && p.stock > 0)
  const oneEach = related.filter((p, i) => related.findIndex((r) => r.subcategory === p.subcategory) === i).slice(0, 4)

  return (
    <ThemeScope theme={category.theme} className="min-h-svh">
      <Header storeName={home.storeName} />
      <main className="mx-auto max-w-[90rem] px-4 pb-24 pt-8 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <div className="tone h-96 overflow-hidden rounded-theme lg:h-[40rem]">
            <SharedPhoto name={`product-${product.slug}`}>
              <Photo src={productPhoto(product, category)} alt={product.name} sizes="(min-width: 64rem) 58vw, 100vw" priority className="size-full object-cover" />
            </SharedPhoto>
          </div>
          <div className="self-center">
            <Link href={`/category/${category.slug}/products${section ? `?section=${section.id}` : ""}`} className="font-medium text-accent underline underline-offset-4">
              {section?.name ?? category.name}
            </Link>
            <h1 className="display size-page mt-4">{product.name}</h1>
            <p className="mt-6 flex items-baseline gap-4"><span className="text-3xl font-semibold">{formatPrice(product.price)}</span><StockNote stock={product.stock} /></p>
            <p className="mb-8 mt-1 text-sm text-quiet">Price includes GST</p>
            <AddToCart slug={product.slug} stock={product.stock} />
          </div>
        </div>
        {oneEach.length > 0 && (
          <section className="mt-24">
            <h2 className="display size-section">More from {category.name}</h2>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {oneEach.map((p) => <li key={p.slug}><ProductCard product={p} category={category} /></li>)}
            </ul>
          </section>
        )}
      </main>
      <Footer storeName={home.storeName} categories={categories} />
    </ThemeScope>
  )
}
