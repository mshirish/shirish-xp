import { parseHash } from "../hooks/hashRoute"

/**
 * The PlainSite element a deep link points at, so `#/projects/devpilot` on a phone
 * scrolls to that project instead of opening a window. Null when there's nothing to scroll to
 * (About Me is the hero at the top; the OS-only apps have no section).
 */
export function sectionForHash(hash: string): string | null {
  const route = parseHash(hash)
  if (!route) return null
  switch (route.appId) {
    case "projects":
      return route.args?.slug ? `project-${route.args.slug}` : "projects"
    case "resume":
      return "resume"
    case "contact":
      return "contact"
    case "glossary":
      return route.args?.slug ? `term-${route.args.slug}` : "glossary"
    case "about":
    case "cmd":
    case "pictures":
    case "imageviewer":
      return null
  }
}
