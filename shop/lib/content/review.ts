import type { Category, Home, Issue } from "./types"
import { checkPage, contrastIssues } from "./validate"

export interface Finding extends Issue {
  level: "fix" | "improve"
}

/** Plain rules, no AI. `fix` blocks publishing, `improve` is advice. */
export function reviewPage(key: string, page: Home | Category): Finding[] {
  const findings: Finding[] = [...checkPage(key, page).issues, ...contrastIssues(page.theme)].map((i) => ({ ...i, level: "fix" }))
  const improve = (field: string, message: string) => findings.push({ field, message, level: "improve" })

  if ("subcategories" in page) {
    if (!page.visible) improve("visible", "This category is hidden, so shoppers cannot find it.")
    if (page.subcategories.length === 0) improve("subcategories", "Add at least one section so shoppers have somewhere to go.")
    if (page.description.length > 0 && page.description.length < 40) improve("description", "The description is very short. Say what shoppers will find here.")

    const photos = page.subcategories.map((s) => s.image.split("?")[0])
    page.subcategories.forEach((s, i) => {
      if (photos[i] && photos.indexOf(photos[i]) !== i) improve(`subcategories.${i}.image`, `${s.name} uses the same photo as another section.`)
    })
  }
  return findings
}
