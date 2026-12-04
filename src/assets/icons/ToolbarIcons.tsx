import { useId, type CSSProperties, type ReactNode } from "react"
import type { IconProps } from "./types"

/*
 * Colour toolbar icons for the Contact Me and My Resume windows. 24px grid,
 * light from the top left. `disabled` fades them like a greyed toolbar button.
 */
interface ToolIconProps extends IconProps {
  disabled?: boolean
}

const faded: CSSProperties = { opacity: 0.45, filter: "grayscale(0.5)" }

function Svg({ size = 24, className, disabled, children }: ToolIconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      style={disabled ? faded : undefined}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

/** Send Message: a letter with a blue arrow flying right. */
export function SendMailIcon(p: ToolIconProps) {
  const id = useId()
  return (
    <Svg {...p}>
      <defs>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D5DDEA" />
        </linearGradient>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FC4FF" />
          <stop offset="1" stopColor="#1E5FD0" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="6.5" width="14" height="10" rx="1" fill={`url(#${id}e)`} stroke="#6D7A90" />
      <path d="M2.8 7 L9.5 12.4 L16.2 7" fill="none" stroke="#6D7A90" strokeLinejoin="round" />
      <path
        d="M12 15.2 H17.5 V12.6 L22.2 16.8 L17.5 21 V18.4 H12 Z"
        fill={`url(#${id}a)`}
        stroke="#123F98"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

/** New Message: a blank sheet with a small yellow spark. */
export function NewMessageIcon(p: ToolIconProps) {
  const id = useId()
  return (
    <Svg {...p}>
      <defs>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DCE1E8" />
        </linearGradient>
      </defs>
      <path d="M5.5 3.5 H14 L18.5 8 V21 H5.5 Z" fill={`url(#${id}p)`} stroke="#7D838D" />
      <path d="M14 3.5 V8 H18.5" fill="#D3D7DE" stroke="#7D838D" strokeLinejoin="round" />
      <path d="M8 11.5 H15.5 M8 14.5 H15.5 M8 17.5 H13" stroke="#A3AEC0" strokeWidth="1.2" />
      <path
        d="M6 1.2 L6.9 3.6 L9.3 4.5 L6.9 5.4 L6 7.8 L5.1 5.4 L2.7 4.5 L5.1 3.6 Z"
        fill="#FFD43A"
        stroke="#C99200"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

/** Cut: open scissors with blue handles. */
export function CutIcon(p: ToolIconProps) {
  return (
    <Svg {...p}>
      <path d="M8.5 2.5 L14.8 14.5 M15.5 2.5 L9.2 14.5" stroke="#8C949E" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="7.5" cy="18" r="3.3" fill="none" stroke="#2D63C8" strokeWidth="2" />
      <circle cx="16.5" cy="18" r="3.3" fill="none" stroke="#2D63C8" strokeWidth="2" />
    </Svg>
  )
}

/** Copy: two overlapping sheets. */
export function CopyIcon(p: ToolIconProps) {
  return (
    <Svg {...p}>
      <rect x="3.5" y="3.5" width="11" height="13" fill="#F4F6FA" stroke="#7D838D" />
      <rect x="9.5" y="7.5" width="11" height="13" fill="#FFFFFF" stroke="#4D6EA8" />
      <path d="M12 11 H18 M12 13.5 H18 M12 16 H16" stroke="#9AB0D6" strokeWidth="1.1" />
    </Svg>
  )
}

/** Paste: a clipboard with a sheet on it. */
export function PasteIcon(p: ToolIconProps) {
  const id = useId()
  return (
    <Svg {...p}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E7C27C" />
          <stop offset="1" stopColor="#B0803A" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="14" height="17.5" rx="1.2" fill={`url(#${id}b)`} stroke="#7B5521" />
      <rect x="8" y="2.5" width="6" height="3.2" rx="0.8" fill="#C8CDD4" stroke="#6E747C" strokeWidth="0.8" />
      <rect x="9.5" y="9" width="10" height="12.5" fill="#FFFFFF" stroke="#7D838D" />
      <path d="M11.5 12 H17.5 M11.5 14.5 H17.5 M11.5 17 H15.5" stroke="#A3AEC0" strokeWidth="1.1" />
    </Svg>
  )
}

/** Download: a green arrow down onto a grey tray. */
export function DownloadIcon(p: ToolIconProps) {
  const id = useId()
  return (
    <Svg {...p}>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#A6EC7E" />
          <stop offset="0.5" stopColor="#4DB52E" />
          <stop offset="1" stopColor="#2A8417" />
        </linearGradient>
      </defs>
      <path d="M3.5 15 V20.5 H20.5 V15" fill="none" stroke="#6E747C" strokeWidth="2" strokeLinejoin="round" />
      <path
        d="M9.5 2.5 H14.5 V10 H18.5 L12 17 L5.5 10 H9.5 Z"
        fill={`url(#${id}a)`}
        stroke="#1E6B12"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

/** Open in new tab: a small window with a blue arrow leaving its corner. */
export function NewTabIcon(p: ToolIconProps) {
  const id = useId()
  return (
    <Svg {...p}>
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5C9CFF" />
          <stop offset="1" stopColor="#0A4FD6" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="6.5" width="15" height="15" rx="1" fill="#FFFFFF" stroke="#4D6EA8" />
      <rect x="2.5" y="6.5" width="15" height="3.5" rx="1" fill={`url(#${id}t)`} stroke="#4D6EA8" />
      <path
        d="M11 13 L20.5 3.5 M14.5 3.5 H20.5 V9.5"
        fill="none"
        stroke="#1E5FD0"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}
