import { glossary, type GlossaryTerm } from "../../data/glossary"

const normalize = (name: string) => name.trim().toLowerCase()

const byName = new Map<string, GlossaryTerm>()
for (const entry of glossary) {
  for (const name of [entry.id, entry.term, ...entry.aliases]) byName.set(normalize(name), entry)
}

/** The entry whose id, term or alias matches `name`, ignoring case and surrounding spaces. */
export function findTerm(name: string): GlossaryTerm | undefined {
  return byName.get(normalize(name))
}

export function findTermById(id: string): GlossaryTerm | undefined {
  return glossary.find((entry) => entry.id === id)
}
