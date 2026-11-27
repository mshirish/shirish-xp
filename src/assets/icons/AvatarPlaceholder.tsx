import { useId } from "react"

/** Placeholder user picture until a real avatar is drawn. Decorative. */
export function AvatarPlaceholder({ size = 48 }: { size?: number }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9FD3FF" />
          <stop offset="1" stopColor="#3D8BE0" />
        </linearGradient>
        <linearGradient id={`${id}-fg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF6E8" />
          <stop offset="1" stopColor="#E9C9A0" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" fill={`url(#${id}-bg)`} />
      <circle cx="24" cy="19" r="9" fill={`url(#${id}-fg)`} />
      <path d="M7 48 C 8 35, 16 30, 24 30 S 40 35, 41 48 Z" fill="#2E4FA8" />
      <path d="M15 12 Q24 4 33 12 Q30 9 24 9 Q18 9 15 12 Z" fill="#3A2A1E" />
    </svg>
  )
}
