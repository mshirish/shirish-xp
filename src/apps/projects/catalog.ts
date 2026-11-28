import { projects as allProjects, type GalleryItem, type Project, type ProjectCategory } from "../../data/projects"

export type Filter = "all" | ProjectCategory
export const FILTERS: readonly Filter[] = ["all", "cloud", "backend", "ai", "hackathon"]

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
 * The gallery at the top of a project page. When the captioned `gallery` already holds
 * every screenshot in `images`, it is the gallery (DevPilot). Otherwise the screenshots
 * are, and `gallery` gets its own section further down (Levant Table's AWS evidence).
 */
export function mediaSlides(project: Project, altPrefix: string): MediaSlide[] {
  if (galleryCoversImages(project)) return project.gallery!.items.map(toSlide)
  return project.images.map((src, i) => ({ src, alt: `${altPrefix} ${i + 1} of ${project.name}`, ...SCREENSHOT }))
}

/** The `gallery` when it isn't already the top media, else undefined. */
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

const toSlide = ({ src, alt, caption, width, height }: GalleryItem): MediaSlide => ({ src, alt, caption, width, height })

/** What a card's badge counts: one video, or the top gallery's images. */
export function mediaCount(project: Project): { kind: "video" | "image"; count: number } {
  if (project.video) return { kind: "video", count: 1 }
  return { kind: "image", count: mediaSlides(project, "").length }
}

/** Card thumbnail: the video poster, else the first screenshot. */
export function thumbnail(project: Project): string | undefined {
  return project.video?.poster ?? project.images[0]
}
