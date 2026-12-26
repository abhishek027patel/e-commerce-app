import Link from "next/link"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { HomeStage } from "@/components/home-stage"
import { Photo } from "@/components/photo"
import { ThemeScope } from "@/components/theme-scope"
import { productPhoto } from "@/components/product-card"
import { getCategories, getHome } from "@/lib/content/store"
import { formatPrice, products } from "@/lib/products"

export default async function HomePage() {
  const [home, categories] = await Promise.all([getHome(), getCategories()])
  const picks = categories.flatMap((category) => {
    const product = products.find((p) => p.category === category.slug && p.stock > 0)
    return product ? [{ category, product }] : []
  })

  return (
    <main>
      <HomeStage home={home} categories={categories} header={<Header storeName={home.storeName} />} />
      <ThemeScope theme={home.theme}>
        <section className="mx-auto max-w-[90rem] px-4 py-16 lg:px-8 lg:py-24">
          <h2 className="display size-section">One thing from every shop</h2>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {picks.map(({ category, product }) => (
              <li key={category.slug}>
                <ThemeScope theme={category.theme} className="overflow-hidden rounded-theme">
                  <Link href={`/product/${product.slug}`} className="group grid h-44 grid-cols-[2fr_3fr]">
                    <span className="overflow-hidden">
                      <Photo src={productPhoto(product, category)} alt="" sizes="(min-width: 64rem) 14vw, 40vw" className="size-full object-cover transition duration-(--speed) group-hover:scale-105 group-hover:brightness-[0.72]" />
                    </span>
                    <span className="flex flex-col justify-between p-5">
                      <span className="display size-card">{product.name}</span>
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-semibold text-accent">{formatPrice(product.price)}</span>
                        <span className="text-sm text-quiet">{category.name}</span>
                      </span>
                    </span>
                  </Link>
                </ThemeScope>
              </li>
            ))}
          </ul>
        </section>
        <section className="story relative">
          <div className="sticky top-0 grid h-svh place-items-end overflow-hidden">
            <div className="story-frame absolute inset-0">
              <Photo src={home.storyImage} alt={home.storyImageAlt} sizes="100vw" className="size-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 via-40% to-transparent to-75%" />
            </div>
            <div className="story-text relative mx-auto w-full max-w-[90rem] px-4 pb-14 text-white lg:px-8">
              <h2 className="display size-page max-w-4xl">{home.storyTitle}</h2>
              <p className="mt-4 max-w-xl text-lg">{home.storyText}</p>
            </div>
          </div>
        </section>
        <Footer storeName={home.storeName} categories={categories} />
      </ThemeScope>
    </main>
  )
}
