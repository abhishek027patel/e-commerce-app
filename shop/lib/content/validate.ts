import { contrast, isHex, mix } from "./color"
import {
  CORNERS, FONT_IDS, LAYOUTS, MOTIONS,
  type Category, type Home, type Issue, type Subcategory, type Theme,
} from "./types"

export const MIN_CONTRAST = 4.5

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const RESERVED = new Set(["home"])

export function isAllowedImage(value: unknown): value is string {
  if (typeof value !== "string") return false
  if (/^\/uploads\/[a-f0-9]{32}\.(jpg|png|webp)$/.test(value)) return true
  try {
    const url = new URL(value)
    return url.protocol === "https:" && url.hostname === "images.unsplash.com"
  } catch {
    return false
  }
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {}

/** Collects every problem at once and copies only known fields, so unexpected input is dropped. */
class Reader {
  issues: Issue[] = []
  constructor(private source: Record<string, unknown>, private prefix = "") {}

  private add(field: string, message: string) {
    this.issues.push({ field: this.prefix + field, message })
  }

  text(field: string, label: string, max: number) {
    const raw = this.source[field]
    const value = typeof raw === "string" ? raw.trim() : ""
    if (!value) this.add(field, `${label} is empty.`)
    else if (value.length > max) this.add(field, `${label} is ${value.length} characters. The limit is ${max}.`)
    return value
  }

  color(field: string, label: string) {
    const value = this.source[field]
    if (isHex(value)) return value.toLowerCase()
    this.add(field, `${label} must be a colour like #1a2b3c.`)
    return "#000000"
  }

  image(field: string, label: string) {
    const value = this.source[field]
    if (isAllowedImage(value)) return value
    this.add(field, `${label} must be an uploaded photo or an images.unsplash.com address.`)
    return ""
  }

  choice<const T extends readonly string[]>(field: string, label: string, options: T): T[number] {
    const value = this.source[field]
    if (typeof value === "string" && options.includes(value)) return value
    this.add(field, `${label} must be one of: ${options.join(", ")}.`)
    return options[0]
  }
}

function readTheme(input: unknown, issues: Issue[]): Theme {
  const r = new Reader(asRecord(input), "theme.")
  const theme: Theme = {
    background: r.color("background", "Background"),
    surface: r.color("surface", "Panel colour"),
    foreground: r.color("foreground", "Text colour"),
    accent: r.color("accent", "Accent"),
    font: r.choice("font", "Heading font", FONT_IDS),
    corners: r.choice("corners", "Corners", CORNERS),
    layout: r.choice("layout", "Banner layout", LAYOUTS),
    motion: r.choice("motion", "Motion", MOTIONS),
  }
  issues.push(...r.issues)
  return theme
}

/** Kept apart from the format checks: an unreadable draft may be saved, but not published. */
export function contrastIssues(theme: Theme): Issue[] {
  if (![theme.background, theme.surface, theme.foreground, theme.accent].every(isHex)) return []
  const quiet = mix(theme.foreground, theme.background, 0.78)
  const pairs: [string, string, string, string][] = [
    ["theme.foreground", "Text on the background", theme.foreground, theme.background],
    ["theme.foreground", "Text on panels", theme.foreground, theme.surface],
    ["theme.foreground", "Quiet text on the background", quiet, theme.background],
    ["theme.foreground", "Quiet text on panels", quiet, theme.surface],
    ["theme.accent", "Accent on the background", theme.accent, theme.background],
    ["theme.accent", "Accent on panels", theme.accent, theme.surface],
  ]
  return pairs.flatMap(([field, label, a, b]) => {
    const ratio = contrast(a, b)
    // Rounded down, so 4.49 is never shown as passing.
    return ratio >= MIN_CONTRAST
      ? []
      : [{ field, message: `${label} is hard to read: ${(Math.floor(ratio * 10) / 10).toFixed(1)} to 1. It needs ${MIN_CONTRAST} to 1.` }]
  })
}

export interface Checked<T> {
  value: T
  issues: Issue[]
}

export function checkCategory(input: unknown): Checked<Category> {
  const source = asRecord(input)
  const r = new Reader(source)
  const issues: Issue[] = []

  const slug = typeof source.slug === "string" ? source.slug : ""
  if (!SLUG.test(slug) || slug.length > 40 || RESERVED.has(slug)) {
    issues.push({ field: "slug", message: "The page address can use small letters, numbers and single dashes." })
  }

  const list = Array.isArray(source.subcategories) ? source.subcategories.slice(0, 13) : []
  if (list.length > 12) issues.push({ field: "subcategories", message: "Use 12 sections or fewer." })
  const seen = new Set<string>()
  const subcategories = list.map((item, i): Subcategory => {
    const record = asRecord(item)
    const s = new Reader(record, `subcategories.${i}.`)
    const id = typeof record.id === "string" ? record.id : ""
    if (!SLUG.test(id) || seen.has(id)) issues.push({ field: `subcategories.${i}.id`, message: "This section has a missing or repeated ID." })
    seen.add(id)
    const value = {
      id,
      name: s.text("name", "Section name", 30),
      description: s.text("description", "Section description", 80),
      image: s.image("image", "Section photo"),
    }
    issues.push(...s.issues)
    return value
  })

  const value: Category = {
    slug,
    name: r.text("name", "Name", 24),
    tagline: r.text("tagline", "Tagline", 40),
    description: r.text("description", "Description", 220),
    image: r.image("image", "Main photo"),
    imageAlt: r.text("imageAlt", "Photo description", 140),
    visible: source.visible === true,
    theme: readTheme(source.theme, issues),
    subcategories,
  }
  return { value, issues: [...r.issues, ...issues] }
}

export function checkHome(input: unknown): Checked<Home> {
  const source = asRecord(input)
  const r = new Reader(source)
  const issues: Issue[] = []
  const value: Home = {
    storeName: r.text("storeName", "Store name", 24),
    headline: r.text("headline", "Headline", 50),
    intro: r.text("intro", "Introduction", 180),
    storyTitle: r.text("storyTitle", "Story title", 60),
    storyText: r.text("storyText", "Story text", 220),
    storyImage: r.image("storyImage", "Story photo"),
    storyImageAlt: r.text("storyImageAlt", "Story photo description", 140),
    theme: readTheme(source.theme, issues),
  }
  return { value, issues: [...r.issues, ...issues] }
}

export const checkPage = (key: string, input: unknown): Checked<Home | Category> =>
  key === "home" ? checkHome(input) : checkCategory(input)
