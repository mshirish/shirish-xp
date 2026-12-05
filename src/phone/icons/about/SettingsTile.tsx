import type { CSSProperties, ReactNode } from "react"
import styles from "./SettingsTile.module.css"

export interface TileColours {
  /** Top of the gradient. */
  from: string
  /** Bottom of the gradient; the 1px edge is a darker shade of it. */
  to: string
}

interface SettingsTileProps {
  colours: TileColours
  /** A white glyph (an SVG on a 29×29 grid), initials, or an icon on a white tile. */
  children: ReactNode
  size?: number
}

/**
 * A settings-list icon: a 29px glossy rounded square (radius 7) with a gloss on its top half and
 * a 1px darker edge. Decorative: the row or heading beside it carries the words.
 */
export function SettingsTile({ colours, children, size = 29 }: SettingsTileProps) {
  const style = { "--tile-from": colours.from, "--tile-to": colours.to, "--tile-size": `${size}px` } as CSSProperties
  return (
    <span className={styles.tile} style={style} aria-hidden="true">
      {children}
    </span>
  )
}

/** The section icons on About Me: one per paragraph (`icon` in site.ts). */
export type AboutIconId = "cloud" | "gear" | "graduation" | "trophy" | "briefcase"

const ICONS: Record<AboutIconId, { colours: TileColours; glyph: ReactNode }> = {
  cloud: {
    colours: { from: "#5AA0F0", to: "#2A6AD4" },
    glyph: <path d="M9 20.5h11.5a4.5 4.5 0 0 0 .6-8.96A6 6 0 0 0 9.6 12.7 4 4 0 0 0 9 20.5z" fill="#fff" />,
  },
  gear: {
    colours: { from: "#A8ADB5", to: "#6B7078" },
    glyph: (
      <>
        <path
          d="M14.5 6.5l1.4.2.5 2a6 6 0 0 1 1.6.9l2-.6 1 1.2-1 1.8c.3.5.5 1.1.6 1.7l1.9.8v1.6l-1.9.8a6 6 0 0 1-.6 1.7l1 1.8-1 1.2-2-.6a6 6 0 0 1-1.6.9l-.5 2-1.4.2-1.4-.2-.5-2a6 6 0 0 1-1.6-.9l-2 .6-1-1.2 1-1.8a6 6 0 0 1-.6-1.7l-1.9-.8v-1.6l1.9-.8c.1-.6.3-1.2.6-1.7l-1-1.8 1-1.2 2 .6a6 6 0 0 1 1.6-.9l.5-2z"
          fill="#fff"
        />
        <circle cx="14.5" cy="14.5" r="2.6" fill="#7E838B" />
      </>
    ),
  },
  graduation: {
    colours: { from: "#A57BE8", to: "#6E43C2" },
    glyph: (
      <>
        <path d="M14.5 8 4.5 12.5l10 4.5 10-4.5z" fill="#fff" />
        <path d="M8.5 15v4c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6v-4l-6 2.7z" fill="#fff" />
        <path d="M23 13v5.5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
      </>
    ),
  },
  trophy: {
    colours: { from: "#F7C948", to: "#D99A0B" },
    glyph: (
      <>
        <path d="M10 7h9v4.5a4.5 4.5 0 0 1-9 0z" fill="#fff" />
        <path
          d="M10 9H7.2v1.3A3.3 3.3 0 0 0 10.5 13.6M19 9h2.8v1.3a3.3 3.3 0 0 1-3.3 3.3"
          fill="none"
          stroke="#fff"
          strokeWidth="1.5"
        />
        <path d="M13.4 15.6h2.2v3h-2.2zM10.5 19h8v2.5h-8z" fill="#fff" />
      </>
    ),
  },
  briefcase: {
    colours: { from: "#5FCB72", to: "#2E9A45" },
    glyph: (
      <>
        <path
          d="M11.5 9.5V8a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 17.5 8v1.5"
          fill="none"
          stroke="#fff"
          strokeWidth="1.6"
        />
        <rect x="6.5" y="9.5" width="16" height="11.5" rx="2" fill="#fff" />
        <path d="M6.5 14h16" stroke="#3FAE55" strokeWidth="1.2" />
        <rect x="13" y="12.6" width="3" height="2.8" rx=".6" fill="#3FAE55" />
      </>
    ),
  },
}

const isAboutIcon = (id: string): id is AboutIconId => Object.hasOwn(ICONS, id)

/** The glossy section icon for an About paragraph; unknown ids fall back to the cloud. */
export function AboutIcon({ id }: { id: string }) {
  const icon = ICONS[isAboutIcon(id) ? id : "cloud"]
  return (
    <SettingsTile colours={icon.colours}>
      <svg viewBox="0 0 29 29" width="100%" height="100%" focusable="false">
        {icon.glyph}
      </svg>
    </SettingsTile>
  )
}
