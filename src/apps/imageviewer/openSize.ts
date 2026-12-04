import { findWallpaper, type Wallpaper } from "../../data/wallpapers"
import { FRAME_WIDTH, TITLE_BAR_HEIGHT } from "../../os/window/metrics"
import { useOsStore } from "../../store/os"
import type { AppArgsMap, Size } from "../registry"

/** Image Viewer layout (ImageViewerApp.module.css): grey margin round the photo, bottom toolbar. */
const VIEWER_PADDING = 12
const VIEWER_TOOLBAR = 40
/** The photo may fill at most this much of the desktop when the viewer opens. */
const VIEWER_FIT = 0.85

/** The picture a viewer window shows: its `wallpaperId`, or the current desktop background. */
export function viewerPicture(args: AppArgsMap["imageviewer"] | undefined): Wallpaper {
  return findWallpaper(args?.wallpaperId ?? useOsStore.getState().wallpaperId)
}

/**
 * The Image Viewer's opening size: the photo fitted within 85% of the desktop (never enlarged
 * past its own size), plus the grey margin, toolbar, title bar and frame. Uses the size in
 * wallpapers.ts, so no image has to load first.
 */
export function imageViewerSize(args: AppArgsMap["imageviewer"] | undefined, desktop: Size): Size {
  const picture = viewerPicture(args)
  const scale = Math.min((desktop.w * VIEWER_FIT) / picture.width, (desktop.h * VIEWER_FIT) / picture.height, 1)
  return {
    w: Math.round(picture.width * scale) + 2 * VIEWER_PADDING + 2 * FRAME_WIDTH,
    h: Math.round(picture.height * scale) + 2 * VIEWER_PADDING + VIEWER_TOOLBAR + TITLE_BAR_HEIGHT + FRAME_WIDTH,
  }
}
