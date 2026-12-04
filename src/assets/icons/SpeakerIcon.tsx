import type { IconProps } from "./types"

/** Tray speaker. Shows a red slash when muted. */
export function SpeakerIcon({ size = 16, className, muted = false }: IconProps & { muted?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" className={className} aria-hidden="true" focusable="false">
      <path
        d="M2 6 H5 L9 2.5 V13.5 L5 10 H2 Z"
        fill="#F4F4F4"
        stroke="#20304F"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {muted ? (
        <path d="M10.5 5 L15 11 M15 5 L10.5 11" stroke="#E2401F" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path
          d="M11 5.5 Q12.6 8 11 10.5 M12.8 3.8 Q15.6 8 12.8 12.2"
          fill="none"
          stroke="#F4F4F4"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}
