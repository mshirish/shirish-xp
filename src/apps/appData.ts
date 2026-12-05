/**
 * The app registry's data, shared by the desktop and the phone. No UI and no imports, so the
 * phone can read it without pulling in the desktop's icons, windows or stores.
 * registry.ts re-exports the desktop part and adds each app's desktop UI (icon, component, sizes).
 * The phone side adds each phone app's icon and screen in src/phone/apps/index.ts.
 */

const APP_IDS = ["about", "projects", "resume", "pictures", "contact", "cmd", "glossary", "imageviewer"] as const

export type AppId = (typeof APP_IDS)[number]

/** An app that takes no window arguments. */
type NoArgs = Record<string, never>

/** The arguments each app's window accepts, e.g. `{ slug: "devpilot" }` for a project page. */
export interface AppArgsMap {
  about: NoArgs
  projects: { slug?: string }
  resume: { version?: string }
  pictures: NoArgs
  contact: NoArgs
  cmd: NoArgs
  glossary: { slug?: string }
  imageviewer: { wallpaperId?: string }
}

/** Window arguments for one app, or (default) for any app. */
export type AppArgs<A extends AppId = AppId> = AppArgsMap[A]

export function isAppId(value: string): value is AppId {
  return (APP_IDS as readonly string[]).includes(value)
}

// ---- Phone (docs/phone.md) ----

/**
 * Phone apps. Where an app exists on both, it keeps the desktop's id so hash routes match
 * (`#/contact` opens Mail, `#/pictures` opens Photos). Calculator is phone-only.
 */
export type PhoneAppId = "projects" | "about" | "resume" | "contact" | "glossary" | "pictures" | "calculator"

export interface PhoneAppData {
  id: PhoneAppId
  /** Home screen label and the app's root nav title. */
  label: string
  place: "dock" | "grid"
  /** Position within its place, from 1. */
  order: number
}

export const phoneApps: readonly PhoneAppData[] = [
  { id: "projects", label: "Projects", place: "dock", order: 1 },
  { id: "about", label: "About Me", place: "dock", order: 2 },
  { id: "resume", label: "Résumé", place: "dock", order: 3 },
  { id: "contact", label: "Mail", place: "dock", order: 4 },
  { id: "glossary", label: "Glossary", place: "grid", order: 1 },
  { id: "pictures", label: "Photos", place: "grid", order: 2 },
  { id: "calculator", label: "Calculator", place: "grid", order: 3 },
]

export const phoneAppsById = Object.fromEntries(phoneApps.map((app) => [app.id, app])) as Record<
  PhoneAppId,
  PhoneAppData
>

export function isPhoneAppId(value: string): value is PhoneAppId {
  return phoneApps.some((app) => app.id === value)
}
