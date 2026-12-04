import { useId, type ReactNode } from "react"
import type { IconProps } from "./types"

export type AboutIllustrationId = "cloud" | "server" | "graduation" | "trophy" | "rocket"

interface AboutIllustrationProps extends IconProps {
  name: string
}

/**
 * Small decorative pictures beside the About Me paragraphs. Placeholders until
 * Shirish picks final art. Unknown names fall back to the cloud.
 */
export function AboutIllustration({ name, size = 56, className }: AboutIllustrationProps) {
  const id = useId()
  const Picture = pictures[name as AboutIllustrationId] ?? pictures.cloud
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" className={className} aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${id}s`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1" dy="2" stdDeviation="1.2" floodColor="#001A5C" floodOpacity="0.45" />
        </filter>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.8" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g filter={`url(#${id}s)`}>
        <Picture gloss={`url(#${id}g)`} />
      </g>
    </svg>
  )
}

type PictureProps = { gloss: string }

const pictures: Record<AboutIllustrationId, (p: PictureProps) => ReactNode> = {
  /** A white cloud with an orange upload arrow. */
  cloud: ({ gloss }) => (
    <>
      <path
        d="M15 42 C7 42 4 36 6.5 31 C8.5 27 13 26 15.5 27 C16 19 23 14 30 15.5 C35.5 16.5 39 21 39.5 25 C44.5 24 50.5 27.5 50 34 C49.6 39 45.5 42 41 42 Z"
        fill="#F4F8FF"
        stroke="#7FA0D8"
        strokeWidth="1.5"
      />
      <path d="M12 28 C16 20 26 17 33 20 C24 20 18 24 15 30 Z" fill={gloss} />
      <path
        d="M28 39 V27 M22.5 32 L28 26.5 L33.5 32"
        fill="none"
        stroke="#F0621E"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  /** A stack of three server units with status lights. */
  server: ({ gloss }) => (
    <>
      {[8, 21, 34].map((y) => (
        <g key={y}>
          <rect x="10" y={y} width="36" height="11" rx="2.5" fill="#5B6577" stroke="#2A3140" strokeWidth="1.2" />
          <rect x="11" y={y + 1} width="34" height="4.5" rx="2" fill={gloss} opacity="0.5" />
          <circle cx="16" cy={y + 5.5} r="1.8" fill="#6BE05A" />
          <circle cx="21.5" cy={y + 5.5} r="1.8" fill="#FFB020" />
          <path d={`M28 ${y + 4} H41 M28 ${y + 7} H41`} stroke="#9AA6BB" strokeWidth="1.2" />
        </g>
      ))}
    </>
  ),
  /** A mortarboard with an orange tassel. */
  graduation: ({ gloss }) => (
    <>
      <path d="M16 27 V37 C16 41 40 41 40 37 V27 L28 32 Z" fill="#2B3550" stroke="#141A2B" strokeWidth="1.2" />
      <path d="M4 22 L28 12 L52 22 L28 32 Z" fill="#3A4566" stroke="#141A2B" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M10 21.5 L28 14 L44 20.5 L28 17 Z" fill={gloss} opacity="0.45" />
      <path d="M28 22 L45 26 V38" fill="none" stroke="#F0A21E" strokeWidth="1.6" />
      <path d="M43 38 H47 L46 45 H44 Z" fill="#F0A21E" />
      <circle cx="28" cy="22" r="2" fill="#F0A21E" />
    </>
  ),
  /** A gold cup with handles on a dark base. */
  trophy: ({ gloss }) => (
    <>
      <path
        d="M17 13 C9 13 8 25 18 28 M39 13 C47 13 48 25 38 28"
        fill="none"
        stroke="#C98A10"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M16 9 H40 V18 C40 27 34 32 28 32 C22 32 16 27 16 18 Z"
        fill="#F5B82E"
        stroke="#9A6508"
        strokeWidth="1.3"
      />
      <path d="M19 11 H25 C23 15 23 22 25 28 C20 25 19 20 19 11 Z" fill={gloss} />
      <path d="M25 32 H31 L32 39 H24 Z" fill="#E0A020" stroke="#9A6508" strokeWidth="1.2" />
      <rect x="17" y="39" width="22" height="8" rx="1.5" fill="#3A4566" stroke="#141A2B" strokeWidth="1.2" />
      <path d="M23 43 H33" stroke="#F0A21E" strokeWidth="1.6" />
    </>
  ),
  /** A small rocket climbing to the top right. */
  rocket: ({ gloss }) => (
    <g transform="rotate(45 28 28)">
      <path d="M28 4 C35 10 37 20 36 34 H20 C19 20 21 10 28 4 Z" fill="#F4F6FA" stroke="#6E7C96" strokeWidth="1.3" />
      <path d="M24 10 C26 7 27 6 28 5 C25 12 24 20 24 30 H22 C21.5 21 22 15 24 10 Z" fill={gloss} />
      <circle cx="28" cy="18" r="4" fill="#3F8CF0" stroke="#1E4FA8" strokeWidth="1.3" />
      <path d="M20 26 L13 36 L20 34 Z M36 26 L43 36 L36 34 Z" fill="#E0482B" stroke="#9E2A14" strokeWidth="1" />
      <path d="M23 35 H33 L31 44 L28 50 L25 44 Z" fill="#FFB020" />
      <path d="M25.5 35 H30.5 L29.5 41 L28 44 L26.5 41 Z" fill="#FFF0A0" />
    </g>
  ),
}
