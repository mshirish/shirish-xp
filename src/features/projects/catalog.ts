import { projects as allProjects, type GalleryItem, type Project, type ProjectCategory } from "../../data/projects"

export type Filter = "all" | ProjectCategory
export const FILTERS: readonly Filter[] = ["all", "cloud", "backend", "frontend", "ai", "hackathon"]

/** Projects in a category whose name or any tech matches the query (case-insensitive). */
export function filterProjects(list: readonly Project[], filter: Filter, query: string): Project[] {
  const q = query.trim().toLowerCase()
  return list.filter(
    (p) =>
      (filter === "all" || p.categories.includes(filter)) &&
      (!q || p.name.toLowerCase().includes(q) || p.tech.some((t) => t.toLowerCase().includes(q))),
  )
}

export function findProject(slug: string, list: readonly Project[] = allProjects): Project | undefined {
  return list.find((p) => p.slug === slug)
}

/** A video's length as m:ss: 30 → "0:30", 65.4 → "1:05". */
export function formatDuration(seconds: number): string {
  const s = Math.round(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

/** The short placing from a highlight, for list rows: "2nd of 15 teams · Clark IEEE…" → "2nd of 15". */
export function placing(project: Project): string | undefined {
  return project.highlight?.split(" · ")[0]?.replace(/ teams$/, "")
}

export interface MediaSlide {
  src: string
  alt: string
  caption?: string
  width: number
  height: number
}

/** `images` carry no intrinsic size; the project screenshots are 16:10. */
const SCREENSHOT = { width: 800, height: 500 }

/**
 * The "Screenshots" gallery under a project's video. When the captioned `gallery` already holds
 * every screenshot in `images`, it is that gallery (DevPilot). Otherwise the screenshots
 * are, and `gallery` gets its own section further down (Levant Table's AWS evidence).
 */
export function mediaSlides(project: Project, altPrefix: string): MediaSlide[] {
  const { gallery } = project
  if (gallery && galleryCoversImages(project)) return gallery.items.map(toSlide)
  return project.images.map((src, i) => ({ src, alt: `${altPrefix} ${i + 1} of ${project.name}`, ...SCREENSHOT }))
}

/** The `gallery` when it isn't already the Screenshots gallery, else undefined. */
export function secondaryGallery(project: Project): { title: string; slides: MediaSlide[] } | undefined {
  const { gallery } = project
  if (!gallery?.items.length || galleryCoversImages(project)) return undefined
  return { title: gallery.title, slides: gallery.items.map(toSlide) }
}

function galleryCoversImages(project: Project) {
  const items = project.gallery?.items
  if (!items?.length) return false
  return project.images.every((src) => items.some((item) => item.src === src))
}

const toSlide = ({ src, alt, caption, width, height }: GalleryItem): MediaSlide => ({
  src,
  alt,
  caption,
  width,
  height,
})

/** What the badges on a card's banner count: the video, and the screenshots under it. */
export function mediaCounts(project: Project): { videos: number; images: number } {
  return { videos: project.video ? 1 : 0, images: mediaSlides(project, "").length }
}
