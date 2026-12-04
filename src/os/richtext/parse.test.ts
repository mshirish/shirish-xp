import { describe, expect, it } from "vitest"
import { appsById } from "../../apps/registry"
import { projects } from "../../data/projects"
import { site } from "../../data/site"
import { parseRichText, plainText } from "./parse"

describe("parseRichText", () => {
  it("returns plain text as one segment", () => {
    expect(parseRichText("Just words, (and brackets] too.")).toEqual([
      { type: "text", text: "Just words, (and brackets] too." },
    ])
  })

  it("returns nothing for an empty string", () => {
    expect(parseRichText("")).toEqual([])
  })

  it("parses one link between text", () => {
    expect(parseRichText("I won with [CartTweak](project:carttweak) at Hack4Good.")).toEqual([
      { type: "text", text: "I won with " },
      { type: "link", label: "CartTweak", kind: "project", target: "carttweak" },
      { type: "text", text: " at Hack4Good." },
    ])
  })

  it("parses several links, including adjacent ones at the edges", () => {
    expect(
      parseRichText("[My Projects](app:projects) or [Contact Me](app:contact)[CityFix AI](project:cityfix-ai)"),
    ).toEqual([
      { type: "link", label: "My Projects", kind: "app", target: "projects" },
      { type: "text", text: " or " },
      { type: "link", label: "Contact Me", kind: "app", target: "contact" },
      { type: "link", label: "CityFix AI", kind: "project", target: "cityfix-ai" },
    ])
  })

  it("leaves an unknown token as plain text", () => {
    expect(parseRichText("See [this](mailto:someone) and [CartTweak](project:carttweak).")).toEqual([
      { type: "text", text: "See [this](mailto:someone) and " },
      { type: "link", label: "CartTweak", kind: "project", target: "carttweak" },
      { type: "text", text: "." },
    ])
  })

  it("leaves malformed tokens as plain text", () => {
    const input = "[](app:projects) [x](app:) [x](projects) [x] (app:projects)"
    expect(parseRichText(input)).toEqual([{ type: "text", text: input }])
  })

  it("plainText keeps only the labels", () => {
    expect(plainText("Open [My Projects](app:projects) now.")).toBe("Open My Projects now.")
  })
})

describe("About Me links", () => {
  const slugs = new Set(projects.map((p) => p.slug))
  const links = site.about.paragraphs.flatMap((p) => parseRichText(p.text)).filter((s) => s.type === "link")

  it("all point at real projects and apps", () => {
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      if (link.kind === "term") continue // checked in src/data/glossary.test.ts
      if (link.kind === "project") expect(slugs, link.target).toContain(link.target)
      else expect(appsById, link.target).toHaveProperty(link.target)
    }
  })
})
