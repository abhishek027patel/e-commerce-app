import { describe, expect, it } from "vitest"
import { contrast } from "@/lib/content/color"
import { reviewPage } from "@/lib/content/review"
import { seedCategories, seedHome } from "@/lib/content/seed"
import { checkCategory, checkHome, contrastIssues, isAllowedImage } from "@/lib/content/validate"
import { findProducts, products } from "@/lib/products"

const gaming = seedCategories[0]

describe("starting content", () => {
  it.each([seedHome, ...seedCategories].map((page) => ["slug" in page ? page.slug : "home", page] as const))("%s can be published", (key, page) => {
    expect(reviewPage(key, page).filter((f) => f.level === "fix")).toEqual([])
  })

  it("places every product in a section that exists", () => {
    for (const p of products) {
      const category = seedCategories.find((c) => c.slug === p.category)
      expect(category?.subcategories.some((s) => s.id === p.subcategory), p.slug).toBe(true)
    }
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length)
  })
})

describe("validation", () => {
  it("measures contrast the WCAG way", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21)
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2)
  })

  it("flags unreadable text", () => {
    expect(contrastIssues({ ...gaming.theme, foreground: "#2a2050" })[0].message).toMatch(/hard to read/)
  })

  it("rejects bad colours, long text and a missing store name", () => {
    expect(checkCategory({ ...gaming, theme: { ...gaming.theme, accent: "red;}" } }).issues[0].field).toBe("theme.accent")
    expect(checkCategory({ ...gaming, tagline: "x".repeat(41) }).issues[0].field).toBe("tagline")
    expect(checkHome({ ...seedHome, storeName: " " }).issues[0].field).toBe("storeName")
  })

  it("drops fields it does not know", () => {
    expect(checkCategory({ ...gaming, admin: true }).value).not.toHaveProperty("admin")
  })

  it("never throws on junk", () => {
    for (const junk of [null, 1, "x", [], { theme: 3, subcategories: [null] }]) expect(checkCategory(junk).issues.length).toBeGreaterThan(0)
  })

  it.each([
    ["https://images.unsplash.com/photo-1", true],
    [`/uploads/${"a".repeat(32)}.jpg`, true],
    ["http://images.unsplash.com/photo-1", false],
    ["https://images.unsplash.com.evil.test/x", false],
    ["javascript:alert(1)", false],
    ["/uploads/../site.json", false],
  ])("image %s allowed: %s", (url, allowed) => expect(isAllowedImage(url)).toBe(allowed))
})

describe("product search", () => {
  it("keeps the sort order when filters are used together", () => {
    const prices = findProducts({ category: "gaming", maxPrice: 50000, sort: "price-low" }).map((p) => p.price)
    expect(prices.length).toBeGreaterThan(2)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })
  it("matches every word in any order", () => {
    expect(findProducts({ query: "headphones halo" }).map((p) => p.slug)).toEqual(["halo-over-ear-headphones"])
  })
})
