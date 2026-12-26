/**
 * Sample catalogue with invented products. The Spring Boot catalogue API replaces this file.
 * Prices are whole rupees, including GST.
 */
export interface Product {
  category: string
  subcategory: string
  slug: string
  name: string
  price: number
  stock: number
}

const rows: [category: string, subcategory: string, slug: string, name: string, price: number, stock: number][] = [
  ["gaming", "laptops", "vyper-15-gaming-laptop", "Vyper 15 Gaming Laptop", 94990, 14],
  ["gaming", "laptops", "vyper-17-max-laptop", "Vyper 17 Max Laptop", 148990, 3],
  ["gaming", "handhelds", "pocketplay-handheld-console", "Pocketplay Handheld Console", 32990, 28],
  ["gaming", "handhelds", "pocketplay-travel-case", "Pocketplay Travel Case", 1490, 0],
  ["gaming", "pcs", "northstar-tower-pc", "Northstar Tower PC", 124990, 9],
  ["gaming", "pcs", "northstar-mini-pc", "Northstar Mini PC", 86990, 41],
  ["gaming", "consoles", "orbit-home-console", "Orbit Home Console", 49990, 6],
  ["gaming", "consoles", "orbit-digital-edition", "Orbit Digital Edition", 42990, 17],
  ["electronics", "mobiles", "luma-12-smartphone", "Luma 12 Smartphone", 38990, 2],
  ["electronics", "mobiles", "luma-12-mini", "Luma 12 Mini", 29990, 33],
  ["electronics", "tvs", "vista-55-inch-4k-tv", "Vista 55-inch 4K TV", 46990, 12],
  ["electronics", "tvs", "vista-65-inch-qled-tv", "Vista 65-inch QLED TV", 78990, 24],
  ["electronics", "audio", "halo-over-ear-headphones", "Halo Over-Ear Headphones", 8990, 14],
  ["electronics", "audio", "halo-buds", "Halo Buds", 4490, 3],
  ["electronics", "cameras", "frame-m1-mirrorless-camera", "Frame M1 Mirrorless Camera", 89990, 28],
  ["electronics", "cameras", "frame-40mm-lens", "Frame 40mm Lens", 18990, 0],
  ["electronics", "laptops", "slate-14-laptop", "Slate 14 Laptop", 62990, 9],
  ["electronics", "laptops", "slate-16-laptop", "Slate 16 Laptop", 84990, 41],
  ["home-living", "furniture", "juniper-velvet-sofa", "Juniper Velvet Sofa", 54990, 6],
  ["home-living", "furniture", "cane-lounge-chair", "Cane Lounge Chair", 16990, 17],
  ["home-living", "kitchen", "ember-cast-iron-casserole", "Ember Cast Iron Casserole", 5490, 2],
  ["home-living", "kitchen", "steel-stockpot-8-litres", "Steel Stockpot, 8 Litres", 3290, 33],
  ["home-living", "decor", "gallery-frame-set-of-6", "Gallery Frame Set of 6", 2990, 12],
  ["home-living", "decor", "brass-planter", "Brass Planter", 1290, 24],
  ["home-living", "lighting", "studio-floor-lamp", "Studio Floor Lamp", 6490, 14],
  ["home-living", "lighting", "linen-table-lamp", "Linen Table Lamp", 2790, 3],
  ["beauty", "skincare", "cloud-foam-cleanser", "Cloud Foam Cleanser", 649, 28],
  ["beauty", "skincare", "overnight-repair-cream", "Overnight Repair Cream", 1190, 0],
  ["beauty", "makeup", "desert-eyeshadow-palette", "Desert Eyeshadow Palette", 1890, 9],
  ["beauty", "makeup", "soft-focus-foundation", "Soft Focus Foundation", 1290, 41],
  ["beauty", "haircare", "ionic-hair-dryer", "Ionic Hair Dryer", 3490, 6],
  ["beauty", "haircare", "paddle-brush", "Paddle Brush", 590, 17],
  ["beauty", "fragrance", "rose-amber-eau-de-parfum", "Rose Amber Eau de Parfum", 3990, 2],
  ["beauty", "fragrance", "neroli-travel-spray", "Neroli Travel Spray", 1290, 33],
  ["sports", "gym", "hex-dumbbell-pair-10-kg", "Hex Dumbbell Pair, 10 kg", 3990, 12],
  ["sports", "gym", "adjustable-bench", "Adjustable Bench", 8990, 24],
  ["sports", "shoes", "tempo-running-shoes", "Tempo Running Shoes", 5490, 14],
  ["sports", "shoes", "stride-walking-shoes", "Stride Walking Shoes", 3990, 3],
  ["sports", "outdoor", "ridge-2-person-tent", "Ridge 2-Person Tent", 7990, 28],
  ["sports", "outdoor", "trail-sleeping-bag", "Trail Sleeping Bag", 3490, 0],
  ["sports", "bags", "commuter-backpack-24-litres", "Commuter Backpack, 24 Litres", 2990, 9],
  ["sports", "bags", "gym-duffel", "Gym Duffel", 1890, 41],
  ["books", "fiction", "the-salt-road", "The Salt Road", 399, 6],
  ["books", "fiction", "monsoon-letters", "Monsoon Letters", 349, 17],
  ["books", "non-fiction", "how-small-shops-win", "How Small Shops Win", 499, 2],
  ["books", "non-fiction", "a-year-without-hurry", "A Year Without Hurry", 449, 33],
  ["books", "academic", "data-structures-explained", "Data Structures, Explained", 699, 12],
  ["books", "academic", "operating-systems-workbook", "Operating Systems Workbook", 599, 24],
  ["kids", "toys", "tin-robot-large", "Tin Robot, Large", 1290, 14],
  ["kids", "toys", "wooden-animal-set", "Wooden Animal Set", 990, 3],
  ["kids", "clothing", "bear-fleece-suit", "Bear Fleece Suit", 1190, 28],
  ["kids", "clothing", "striped-pyjamas", "Striped Pyjamas", 690, 0],
  ["kids", "school", "colour-pen-set-of-24", "Colour Pen Set of 24", 449, 9],
  ["kids", "school", "junior-pencil-case", "Junior Pencil Case", 349, 41],
  ["automotive", "car-accessories", "magnetic-phone-mount", "Magnetic Phone Mount", 890, 6],
  ["automotive", "car-accessories", "all-weather-floor-mats", "All-Weather Floor Mats", 2490, 17],
  ["automotive", "bikes", "full-face-helmet", "Full-Face Helmet", 4990, 2],
  ["automotive", "bikes", "leather-riding-gloves", "Leather Riding Gloves", 1990, 33],
  ["automotive", "tools", "combination-spanner-set", "Combination Spanner Set", 2790, 12],
  ["automotive", "tools", "socket-set-46-pieces", "Socket Set, 46 Pieces", 3490, 24],
  ["fashion", "men", "heavyweight-white-tee", "Heavyweight White Tee", 899, 14],
  ["fashion", "men", "oxford-shirt", "Oxford Shirt", 1890, 3],
  ["fashion", "women", "floral-wrap-dress", "Floral Wrap Dress", 2990, 28],
  ["fashion", "women", "ribbed-knit-top", "Ribbed Knit Top", 1490, 0],
  ["fashion", "footwear", "canvas-low-trainers", "Canvas Low Trainers", 3490, 9],
  ["fashion", "footwear", "suede-chelsea-boots", "Suede Chelsea Boots", 5490, 41],
  ["fashion", "jewellery", "pave-bangle", "Pavé Bangle", 2490, 6],
  ["fashion", "jewellery", "pearl-drop-earrings", "Pearl Drop Earrings", 1290, 17],
]

export const products: Product[] = rows.map(([category, subcategory, slug, name, price, stock]) => ({
  category, subcategory, slug, name, price, stock,
}))

export const getProduct = (slug: string) => products.find((p) => p.slug === slug)

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })
export const formatPrice = (amount: number) => rupees.format(amount)

export const SORTS = { featured: "Featured", "price-low": "Price, low to high", "price-high": "Price, high to low" } as const

export interface ProductFilter {
  category?: string
  subcategory?: string
  query?: string
  inStock?: boolean
  maxPrice?: number
  sort?: string
}

export function findProducts({ category, subcategory, query, inStock, maxPrice, sort }: ProductFilter) {
  const words = query?.toLowerCase().split(/\s+/).filter(Boolean) ?? []
  const found = products.filter(
    (p) =>
      (!category || p.category === category) &&
      (!subcategory || p.subcategory === subcategory) &&
      (!inStock || p.stock > 0) &&
      (!maxPrice || p.price <= maxPrice) &&
      words.every((w) => `${p.name} ${p.category} ${p.subcategory}`.toLowerCase().includes(w)),
  )
  if (sort === "price-low") return found.sort((a, b) => a.price - b.price)
  if (sort === "price-high") return found.sort((a, b) => b.price - a.price)
  return found
}
