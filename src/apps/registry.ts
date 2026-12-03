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
import { findWallpaper } from "../data/wallpapers"
import { useOsStore } from "../store/os"

export type AppId = "about" | "projects" | "resume" | "pictures" | "contact" | "cmd" | "glossary" | "imageviewer"

/** Free-form window arguments, e.g. `{ slug: "devpilot" }` for a project page. */
export type AppArgs = Record<string, string>

export interface AppProps {
  windowId: string
  args?: AppArgs
}

export type IconComponent = ComponentType<IconProps>

export interface Size {
  w: number
  h: number
}

/** Window chrome around an app's body (tokens.css: --titlebar-height, --frame-width). */
const TITLE_BAR = 30
const FRAME = 3
/** Image Viewer layout (ImageViewerApp.module.css): grey margin round the photo, bottom toolbar. */
const VIEWER_PADDING = 12
const VIEWER_TOOLBAR = 40
/** The photo may fill at most this much of the desktop when the viewer opens. */
const VIEWER_FIT = 0.85

/**
 * The Image Viewer's opening size: the photo fitted within 85% of the desktop (never enlarged
 * past its own size), plus the grey margin, toolbar, title bar and frame. Uses the size in
 * wallpapers.ts, so no image has to load first.
 */
export function imageViewerSize(args: AppArgs | undefined, desktop: Size): Size {
  const picture = findWallpaper(args?.wallpaperId ?? useOsStore.getState().wallpaperId)
  const scale = Math.min((desktop.w * VIEWER_FIT) / picture.width, (desktop.h * VIEWER_FIT) / picture.height, 1)
  return {
    w: Math.round(picture.width * scale) + 2 * VIEWER_PADDING + 2 * FRAME,
    h: Math.round(picture.height * scale) + 2 * VIEWER_PADDING + VIEWER_TOOLBAR + TITLE_BAR + FRAME,
  }
}

export interface AppDef {
  id: AppId
  /** Window title and taskbar label */
  title: string
  /** A title that depends on the window's args, e.g. "Autumn - Image Viewer". Defaults to `title`. */
  windowTitle?: (args?: AppArgs) => string
  /** Renders at 16, 32 and 48 px */
  icon: IconComponent
  component: LazyExoticComponent<ComponentType<AppProps>>
  defaultSize: Size
  minSize: Size
  /** A size worked out from the args when a new window opens (centred, kept ≥ minSize); else `defaultSize`. */
  openSize?: (args: AppArgs | undefined, desktop: Size) => Size
  singleton: boolean
  /** Shows a desktop icon */
  desktop: boolean
  startMenu: "pinned" | "recent" | "programs" | false
}

/** The one list of apps. Desktop icons, Start menu, cmd `open` and hash routes all read it. */
export const apps: readonly AppDef[] = [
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
    windowTitle: (args) =>
      `${findWallpaper(args?.wallpaperId ?? useOsStore.getState().wallpaperId).title} - Image Viewer`,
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

export const appsById = Object.fromEntries(apps.map((app) => [app.id, app])) as Record<AppId, AppDef>

/** The title bar and taskbar text for a window of this app. */
export function windowTitle(app: AppDef, args?: AppArgs): string {
  return app.windowTitle?.(args) ?? app.title
}

export function isAppId(value: string): value is AppId {
  return value in appsById
}
