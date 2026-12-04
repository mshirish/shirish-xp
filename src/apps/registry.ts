import { lazy, type ComponentType, type LazyExoticComponent } from "react"
import { AboutIcon } from "../assets/icons/AboutIcon"
import { CmdIcon } from "../assets/icons/CmdIcon"
import { ContactIcon } from "../assets/icons/ContactIcon"
import { GlossaryIcon } from "../assets/icons/GlossaryIcon"
import { ImageViewerIcon } from "../assets/icons/ImageViewerIcon"
import { PicturesIcon } from "../assets/icons/PicturesIcon"
import { ProjectsIcon } from "../assets/icons/ProjectsIcon"
import { ResumeIcon } from "../assets/icons/ResumeIcon"
import type { IconProps } from "../assets/icons/types"
import { imageViewerSize, viewerPicture } from "./imageviewer/openSize"

export type AppId = "about" | "projects" | "resume" | "pictures" | "contact" | "cmd" | "glossary" | "imageviewer"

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

export interface AppProps<A extends AppId = AppId> {
  windowId: string
  args?: AppArgs<A>
}

export type IconComponent = ComponentType<IconProps>

export interface Size {
  w: number
  h: number
}

export interface AppDef<A extends AppId = AppId> {
  id: A
  /** Window title and taskbar label */
  title: string
  /** A title that depends on the window's args, e.g. "Autumn - Image Viewer". Defaults to `title`. */
  windowTitle?: (args?: AppArgs<A>) => string
  /** Renders at 16, 32 and 48 px */
  icon: IconComponent
  component: LazyExoticComponent<ComponentType<AppProps<A>>>
  defaultSize: Size
  minSize: Size
  /** A size worked out from the args when a new window opens (centred, kept ≥ minSize); else `defaultSize`. */
  openSize?: (args: AppArgs<A> | undefined, desktop: Size) => Size
  singleton: boolean
  /** Shows a desktop icon */
  desktop: boolean
  startMenu: "pinned" | "recent" | "programs" | false
}

/** Every app's definition, keyed so `AppsById[A]` is `AppDef<A>`. */
export type AppsById = { [A in AppId]: AppDef<A> }

/** Any one app's definition (a union over every app). */
export type AnyAppDef = AppsById[AppId]

/** The one list of apps. Desktop icons, Start menu, cmd `open` and hash routes all read it. */
export const apps: readonly AnyAppDef[] = [
  {
    id: "about",
    title: "About Me",
    icon: AboutIcon,
    component: lazy(() => import("./about/AboutApp")),
    defaultSize: { w: 1000, h: 720 },
    minSize: { w: 560, h: 400 },
    singleton: true,
    desktop: true,
    startMenu: "recent",
  },
  {
    id: "projects",
    title: "My Projects",
    icon: ProjectsIcon,
    component: lazy(() => import("./projects/ProjectsApp")),
    defaultSize: { w: 1040, h: 720 },
    minSize: { w: 600, h: 420 },
    singleton: true,
    desktop: true,
    startMenu: "pinned",
  },
  {
    id: "resume",
    title: "My Resume",
    icon: ResumeIcon,
    component: lazy(() => import("./resume/ResumeApp")),
    defaultSize: { w: 820, h: 760 },
    minSize: { w: 480, h: 400 },
    singleton: true,
    desktop: true,
    startMenu: "recent",
  },
  {
    id: "pictures",
    title: "My Pictures",
    icon: PicturesIcon,
    component: lazy(() => import("./pictures/PicturesApp")),
    defaultSize: { w: 860, h: 600 },
    minSize: { w: 520, h: 380 },
    singleton: true,
    desktop: true,
    startMenu: "programs",
  },
  {
    id: "contact",
    title: "Contact Me",
    icon: ContactIcon,
    component: lazy(() => import("./contact/ContactApp")),
    defaultSize: { w: 620, h: 480 },
    minSize: { w: 460, h: 360 },
    singleton: true,
    desktop: true,
    startMenu: "pinned",
  },
  {
    id: "cmd",
    title: "Command Prompt",
    icon: CmdIcon,
    component: lazy(() => import("./cmd/CmdApp")),
    defaultSize: { w: 680, h: 420 },
    minSize: { w: 400, h: 240 },
    singleton: true,
    desktop: true,
    startMenu: "recent",
  },
  {
    id: "glossary",
    title: "Glossary",
    icon: GlossaryIcon,
    component: lazy(() => import("./glossary/GlossaryApp")),
    defaultSize: { w: 860, h: 620 },
    minSize: { w: 520, h: 380 },
    singleton: true,
    desktop: true,
    startMenu: "programs",
  },
  {
    id: "imageviewer",
    title: "Image Viewer",
    // Without a wallpaperId it shows the current desktop background.
    windowTitle: (args) => `${viewerPicture(args).title} - Image Viewer`,
    icon: ImageViewerIcon,
    component: lazy(() => import("./imageviewer/ImageViewerApp")),
    defaultSize: { w: 800, h: 560 },
    openSize: imageViewerSize,
    minSize: { w: 420, h: 320 },
    singleton: true,
    desktop: false,
    startMenu: false,
  },
]

export const appsById = Object.fromEntries(apps.map((app) => [app.id, app])) as AppsById

/** The title bar and taskbar text for a window of this app. */
export function windowTitle<A extends AppId>(appId: A, args?: AppArgs<A>): string {
  const app: AppDef<A> = appsById[appId]
  return app.windowTitle?.(args) ?? app.title
}

export function isAppId(value: string): value is AppId {
  return value in appsById
}
