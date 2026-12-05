import { describe, expect, it } from "vitest"
import { filterTerms } from "../features/glossary/catalog"
import { parseRichText } from "../features/richtext/parse"
import { findTerm, findTermById } from "../features/glossary/match"
import { glossary } from "./glossary"
import { projects } from "./projects"
import { site } from "./site"
import { skillGroups } from "./skills"

describe("findTerm (alias matching)", () => {
  it("matches the term, the id and every alias, ignoring case and spaces", () => {
    expect(findTerm("Terraform")?.id).toBe("terraform")
    expect(findTerm("terraform")?.id).toBe("terraform")
    expect(findTerm("  TERRAFORM ")?.id).toBe("terraform")
    expect(findTerm("load-balancer")?.id).toBe("load-balancer")
    expect(findTerm("ALB")?.id).toBe("load-balancer")
    expect(findTerm("application load balancer")?.id).toBe("load-balancer")
    expect(findTerm("Postgres")?.id).toBe("postgresql")
    expect(findTerm("Tesseract.js")?.id).toBe("ocr")
    expect(findTerm("Next.js 14")?.id).toBe("nextjs")
    expect(findTerm("PostgreSQL + pgvector")?.id).toBe("pgvector")
  })

  it("returns undefined for an unknown name", () => {
    expect(findTerm("COBOL")).toBeUndefined()
    expect(findTerm("")).toBeUndefined()
  })

  it("never maps one name to two entries", () => {
    const owner = new Map<string, string>()
    for (const g of glossary) {
      for (const name of [g.id, g.term, ...g.aliases]) {
        const key = name.toLowerCase()
        expect(owner.get(key) ?? g.id, `"${name}" is used by ${owner.get(key)} and ${g.id}`).toBe(g.id)
        owner.set(key, g.id)
      }
    }
  })

  it("has unique ids, an https docs link and a short line on every entry", () => {
    expect(new Set(glossary.map((g) => g.id)).size).toBe(glossary.length)
    for (const g of glossary) {
      expect(g.docsUrl, g.id).toMatch(/^https:\/\//)
      expect(g.short.split(/\s+/).length, g.id).toBeLessThanOrEqual(18)
    }
  })
})

describe("term tokens", () => {
  it("parses [label](term:<id>)", () => {
    expect(parseRichText("Built with [Terraform](term:terraform) on AWS.")).toEqual([
      { type: "text", text: "Built with " },
      { type: "link", label: "Terraform", kind: "term", target: "terraform" },
      { type: "text", text: " on AWS." },
    ])
  })

  /** Every page's prose, in page order. About Me is one page; each project page is one. */
  const pages: [string, string[]][] = [
    ["About Me", site.about.paragraphs.map((p) => p.text)],
    ...projects.map((p): [string, string[]] => [
      p.slug,
      [
        p.summary,
        p.caseStudy?.overview,
        ...(p.caseStudy?.built ?? []),
        ...(p.howItWorks ?? []),
        ...(p.caseStudy?.cloud?.views ?? []).flatMap((v) => [v.caption, v.note]),
        ...(p.caseStudy?.cloud?.decisions ?? []),
        ...(p.caseStudy?.limitations ?? []),
      ].filter((t): t is string => Boolean(t)),
    ]),
  ]

  it("point at real glossary entries, at most once per term per page", () => {
    for (const [page, texts] of pages) {
      const ids = texts
        .flatMap((t) => parseRichText(t))
        .flatMap((s) => (s.type === "link" && s.kind === "term" ? [s.target] : []))
      for (const id of ids) expect(findTermById(id), `${page}: term:${id}`).toBeDefined()
      expect(new Set(ids).size, `${page} marks a term twice: ${ids.join(", ")}`).toBe(ids.length)
    }
  })

  it("aren't left in fields that render as plain text", () => {
    const plain = projects.flatMap((p) => [
      p.name,
      p.subtitle,
      p.highlight ?? "",
      p.credits?.text ?? "",
      p.demoNote ?? "",
      p.wakeNote ?? "",
    ])
    for (const text of [...plain, site.bio, site.description]) expect(text).not.toMatch(/\]\(term:/)
  })
})

describe("tech tags and skills", () => {
  it("all have a glossary entry, so they all get a tooltip", () => {
    const names = [...projects.flatMap((p) => p.tech), ...skillGroups.flatMap((g) => g.items.map((i) => i.name))]
    const unmatched = names.filter((n) => !findTerm(n))
    expect(unmatched).toEqual([])
  })
})

describe("Glossary search", () => {
  it("matches term, aliases and description, A–Z within a category", () => {
    expect(filterTerms(glossary, "all", "k8s").map((t) => t.id)).toEqual(["kubernetes"])
    expect(filterTerms(glossary, "all", "receipt").map((t) => t.id)).toEqual(["ocr"])
    const cloud = filterTerms(glossary, "cloud", "").map((t) => t.term)
    expect(cloud).toEqual([...cloud].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })))
    expect(filterTerms(glossary, "tools", "terraform")).toEqual([])
  })
})
