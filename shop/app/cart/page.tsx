import type { Metadata } from "next"
import { CartView } from "@/components/cart-view"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { ThemeScope } from "@/components/theme-scope"
import { getCategories, getHome } from "@/lib/content/store"

export const metadata: Metadata = { title: "Your cart" }

export default async function CartPage() {
  const [home, categories] = await Promise.all([getHome(), getCategories()])
  return (
    <ThemeScope theme={home.theme} className="min-h-svh">
      <Header storeName={home.storeName} />
      <main className="mx-auto max-w-[90rem] px-4 pb-24 pt-12 lg:px-8">
        <h1 className="display size-page mb-8">Your cart</h1>
        <CartView categories={categories} />
      </main>
      <Footer storeName={home.storeName} categories={categories} />
    </ThemeScope>
  )
}
