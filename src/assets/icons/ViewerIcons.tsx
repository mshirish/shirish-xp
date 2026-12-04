import { useId, type ReactNode } from "react"

interface ViewerIconProps {
  size?: number
  disabled?: boolean
}

/** Glossy round button face, light from the top left. Green for navigation, blue for actions. */
function Round({
  size = 24,
  tone,
  disabled,
  children,
}: ViewerIconProps & { tone: "green" | "blue"; children: ReactNode }) {
  const id = useId()
  const [light, mid, dark, edge] =
    tone === "green" ? ["#B8F0A0", "#4DB33A", "#2B7F1E", "#22661A"] : ["#BFDCFF", "#3D86E8", "#1A55C2", "#164A9E"]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      style={disabled ? { filter: "grayscale(1)", opacity: 0.5 } : undefined}
    >
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="10.5" fill={`url(#${id})`} stroke={edge} strokeWidth="1" />
      {children}
    </svg>
  )
}

export function PreviousImageIcon(p: ViewerIconProps) {
  return (
    <Round tone="green" {...p}>
      <path
        d="M14 6.5 L8 12 L14 17.5"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Round>
  )
}

export function NextImageIcon(p: ViewerIconProps) {
  return (
    <Round tone="green" {...p}>
      <path
        d="M10 6.5 L16 12 L10 17.5"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Round>
  )
}

/** A small monitor: "Set as Desktop Background". */
export function SetBackgroundIcon(p: ViewerIconProps) {
  return (
    <Round tone="blue" {...p}>
      <rect x="6" y="7" width="12" height="8.5" rx="1" fill="#fff" />
      <rect x="7.3" y="8.3" width="9.4" height="5.9" fill="#4FA83A" />
      <rect x="7.3" y="8.3" width="9.4" height="3" fill="#7CC0FF" />
      <path d="M10 18 H14 M12 15.5 V18" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </Round>
  )
}
