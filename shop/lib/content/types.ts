/** Content an admin can edit. Pages are drawn from this data, never from hard-coded styles. */

export const LAYOUTS = ["immersive", "spotlight", "editorial", "playful"] as const
export const CORNERS = ["sharp", "soft", "round"] as const
export const MOTIONS = ["calm", "standard", "lively"] as const
export const FONT_IDS = [
  "instrument", "grotesk", "chakra", "fraunces", "italiana",
  "barlow", "newsreader", "baloo", "saira", "bodoni",
] as const

export type FontId = (typeof FONT_IDS)[number]

export interface Theme {
  background: string
  surface: string
  foreground: string
  accent: string
  font: FontId
  corners: (typeof CORNERS)[number]
  layout: (typeof LAYOUTS)[number]
  motion: (typeof MOTIONS)[number]
}

export interface Subcategory {
  /** Stays the same when the name changes, because products point to it. */
  id: string
  name: string
  description: string
  image: string
}

export interface Category {
  slug: string
  name: string
  tagline: string
  description: string
  image: string
  imageAlt: string
  visible: boolean
  theme: Theme
  subcategories: Subcategory[]
}

export interface Home {
  /** Shown in the header, footer and browser tab of every page. */
  storeName: string
  headline: string
  intro: string
  storyTitle: string
  storyText: string
  storyImage: string
  storyImageAlt: string
  theme: Theme
}

export interface Version<T> {
  id: string
  at: string
  by: string
  data: T
}

/** Visitors see `published`. Admins edit `draft`. Each publish adds to `versions`. */
export interface Page<T> {
  draft: T
  published: T | null
  versions: Version<T>[]
}

export interface AuditEntry {
  at: string
  by: string
  action: string
  page: string
}

export interface Site {
  home: Page<Home>
  categories: Page<Category>[]
  audit: AuditEntry[]
}

export interface Issue {
  field: string
  message: string
}
