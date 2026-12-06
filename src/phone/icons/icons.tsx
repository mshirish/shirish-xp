import { avatarImage } from "../../data/avatar"
import { AppIcon } from "./AppIcon"

/*
 * The phone's app icons: original drawings in a glossy, skeuomorphic style (docs/phone.md).
 * Each glyph is on a 62×62 grid; AppIcon adds the tile, gloss and shadow.
 */

export function ProjectsIcon() {
  return (
    <AppIcon background="linear-gradient(180deg,#8cc0ff 0%,#3f86ea 48%,#1f5fd0 100%)">
      <path d="M12 21a3 3 0 0 1 3-3h10l4 4h18a3 3 0 0 1 3 3v3H12z" fill="#f2b630" />
      <rect x="12" y="25" width="38" height="21" rx="3" fill="#ffc928" />
      <rect x="12" y="25" width="38" height="3" fill="#ffe27a" />
    </AppIcon>
  )
}

/** About Me is Shirish's photo, with the same radius and gloss as every other icon. */
export function AboutIcon() {
  return <AppIcon background="linear-gradient(180deg,#bdeccf 0%,#5cc08a 45%,#2e8d5c 100%)" image={avatarImage(62)} />
}

export function ResumeIcon() {
  return (
    <AppIcon background="linear-gradient(180deg,#fdfdfd 0%,#e4e4e4 50%,#c4c4c4 100%)">
      <rect x="15" y="9" width="32" height="44" rx="1.5" fill="#fff" stroke="#c9c9c9" />
      <rect x="15" y="9" width="32" height="8" fill="#d9534f" />
      {[23, 29, 35, 41].map((y) => (
        <rect key={y} x="20" y={y} width={y === 41 ? 14 : 22} height="2.6" rx="1.3" fill="#a3a3a3" />
      ))}
    </AppIcon>
  )
}

export function MailIcon() {
  return (
    <AppIcon background="linear-gradient(180deg,#ffd29a 0%,#fb9a3c 45%,#e4600f 100%)">
      <rect x="11" y="18" width="40" height="27" rx="2.5" fill="#fff" />
      <path d="M12 20 31 34 50 20" fill="none" stroke="#d8d8d8" strokeWidth="2.2" strokeLinejoin="round" />
    </AppIcon>
  )
}

export function GlossaryIcon() {
  return (
    <AppIcon background="linear-gradient(180deg,#b9875c 0%,#8a5428 50%,#5c3313 100%)">
      <rect x="12" y="9" width="5" height="44" rx="1" fill="#4a2810" />
      <rect x="16" y="10" width="34" height="42" rx="2" fill="#f7ecd2" />
      <text
        x="33"
        y="38"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="19"
        fontWeight="700"
        fill="#5c3313"
      >
        Aa
      </text>
    </AppIcon>
  )
}

export function PhotosIcon() {
  return (
    <AppIcon background="linear-gradient(180deg,#b7e6fb 0%,#59b5ea 45%,#2a83c9 100%)">
      <g transform="rotate(-8 31 31)">
        <rect x="13" y="14" width="36" height="34" rx="1.5" fill="#fff" />
        <rect x="17" y="18" width="28" height="22" fill="#8fd0f5" />
        <path d="M17 33c6-4 13-5 28-2v9H17z" fill="#4c9a2a" />
      </g>
    </AppIcon>
  )
}

export function CalculatorIcon() {
  const keys = [0, 1, 2, 3].flatMap((col) => [0, 1, 2].map((row) => ({ col, row })))
  return (
    <AppIcon background="linear-gradient(180deg,#7a7a7a 0%,#454545 50%,#262626 100%)">
      {keys.map(({ col, row }) => (
        <rect
          key={`${col}-${row}`}
          x={12 + col * 10}
          y={17 + row * 10}
          width="8"
          height="8"
          rx="2"
          fill={col === 3 ? "#f7a33a" : "#e6e6e6"}
        />
      ))}
    </AppIcon>
  )
}

/** A generic code glyph for the GitHub link (not the GitHub logo). */
export function CodeIcon() {
  return (
    <AppIcon background="linear-gradient(180deg,#5a5a5a 0%,#2a2a2a 50%,#111111 100%)">
      <path
        d="M22 22 13 31l9 9M40 22l9 9-9 9M35 18l-8 26"
        fill="none"
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </AppIcon>
  )
}

/** A contact card for the LinkedIn link (not the LinkedIn logo). */
export function ProfileCardIcon() {
  return (
    <AppIcon background="linear-gradient(180deg,#a8d6fa 0%,#3c95e0 45%,#1663b5 100%)">
      <rect x="11" y="17" width="40" height="28" rx="4" fill="#fff" />
      <circle cx="22" cy="27" r="4.5" fill="#1663b5" />
      <path d="M14.5 40c.6-5 3.6-7.5 7.5-7.5s6.9 2.5 7.5 7.5z" fill="#1663b5" />
      <rect x="33" y="25" width="13" height="3" rx="1.5" fill="#9cc3e6" />
      <rect x="33" y="31" width="10" height="3" rx="1.5" fill="#9cc3e6" />
    </AppIcon>
  )
}
