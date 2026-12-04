import { glossary as allTerms, type GlossaryCategory, type GlossaryTerm } from "../../data/glossary"

export type CategoryFilter = "all" | GlossaryCategory
export const CATEGORY_FILTERS: readonly CategoryFilter[] = [
  "all",
  "cloud",
  "devops",
  "backend",
  "data",
  "ai",
  "frontend",
  "tools",
]

const byTerm = (a: GlossaryTerm, b: GlossaryTerm) => a.term.localeCompare(b.term, "en", { sensitivity: "base" })

/** Terms in a category whose term, aliases or description contain the query (case-insensitive), A–Z. */
export function filterTerms(list: readonly GlossaryTerm[], category: CategoryFilter, query: string): GlossaryTerm[] {
  const q = query.trim().toLowerCase()
  return list
    .filter(
      (t) =>
        (category === "all" || t.category === category) &&
        (!q || [t.term, t.short, ...t.aliases].some((text) => text.toLowerCase().includes(q))),
    )
    .sort(byTerm)
}

/** How many terms each category holds (before any search). */
export const CATEGORY_COUNTS = Object.fromEntries(
  CATEGORY_FILTERS.map((c) => [c, filterTerms(allTerms, c, "").length]),
) as Record<CategoryFilter, number>
