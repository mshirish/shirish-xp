import { describe, expect, it } from "vitest"
import { projects } from "../../data/projects"
import { filterProjects, findProject, mediaCount, mediaSlides, secondaryGallery, thumbnail } from "./catalog"

const slugs = (list: { slug: string }[]) => list.map((p) => p.slug)
const get = (slug: string) => findProject(slug)!

describe("filterProjects", () => {
  it("All with no query keeps every project in data order", () => {
    expect(slugs(filterProjects(projects, "all", ""))).toEqual(["levant-table", "devpilot", "cityfix-ai", "carttweak"])
  })

  it("filters by category", () => {
    expect(slugs(filterProjects(projects, "cloud", ""))).toEqual(["levant-table"])
    expect(slugs(filterProjects(projects, "hackathon", ""))).toEqual(["cityfix-ai", "carttweak"])
    expect(slugs(filterProjects(projects, "ai", ""))).toEqual(["devpilot", "cityfix-ai"])
  })

  it("searches name and tech, case-insensitively, ignoring surrounding spaces", () => {
    expect(slugs(filterProjects(projects, "all", "  DEVPILOT "))).toEqual(["devpilot"])
    expect(slugs(filterProjects(projects, "all", "terraform"))).toEqual(["levant-table"])
    expect(slugs(filterProjects(projects, "all", "typescript"))).toEqual(["devpilot", "cityfix-ai", "carttweak"])
  })

  it("combines category and query", () => {
    expect(slugs(filterProjects(projects, "hackathon", "typescript"))).toEqual(["cityfix-ai", "carttweak"])
    expect(filterProjects(projects, "cloud", "react")).toEqual([])
  })
})

describe("media", () => {
  it("uses the captioned gallery as the top media when it covers every screenshot", () => {
    const slides = mediaSlides(get("devpilot"), "Screenshot")
    expect(slides).toHaveLength(4)
    expect(slides.every((s) => s.caption)).toBe(true)
    expect(secondaryGallery(get("devpilot"))).toBeUndefined()
  })

  it("otherwise shows the screenshots and moves the gallery to its own section", () => {
    const levant = get("levant-table")
    const slides = mediaSlides(levant, "Screenshot")
    expect(slides).toHaveLength(3)
    expect(slides[0]).toMatchObject({ alt: "Screenshot 1 of Levant Table", width: 800, height: 500 })
    expect(secondaryGallery(levant)).toMatchObject({ title: "Verification on AWS" })
    expect(secondaryGallery(levant)!.slides).toHaveLength(4)
  })

  it("counts a video as one video and uses its poster as the thumbnail", () => {
    const cart = get("carttweak")
    expect(mediaCount(cart)).toEqual({ kind: "video", count: 1 })
    expect(thumbnail(cart)).toBe(cart.video!.poster)
  })

  it("counts images in the top gallery", () => {
    expect(mediaCount(get("devpilot"))).toEqual({ kind: "image", count: 4 })
    expect(mediaCount(get("levant-table"))).toEqual({ kind: "image", count: 3 })
  })

  it("findProject returns undefined for an unknown slug", () => {
    expect(findProject("nope")).toBeUndefined()
  })
})
