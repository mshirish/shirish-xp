import styles from "./Wallpaper.module.css"

/**
 * Placeholder wallpaper: blue sky, soft clouds, one rolling green hill.
 * The real WebP/AVIF image from src/assets/wallpaper replaces this later.
 */
export function Wallpaper() {
  return (
    <svg
      className={styles.wallpaper}
      data-wallpaper
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="wp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1F5FCF" />
          <stop offset="0.45" stopColor="#4C8FE6" />
          <stop offset="0.75" stopColor="#9CC8F5" />
          <stop offset="1" stopColor="#D8ECFC" />
        </linearGradient>
        <linearGradient id="wp-hill" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#7FD155" />
          <stop offset="0.35" stopColor="#4DAA2E" />
          <stop offset="1" stopColor="#21701A" />
        </linearGradient>
        <radialGradient id="wp-sheen" cx="0.3" cy="0.15" r="0.6">
          <stop offset="0" stopColor="#E9FFB8" stopOpacity="0.45" />
          <stop offset="1" stopColor="#E9FFB8" stopOpacity="0" />
        </radialGradient>
        <filter id="wp-soft" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="wp-wisp" x="-30%" y="-200%" width="160%" height="500%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>

      <rect width="1600" height="1000" fill="url(#wp-sky)" />

      {/* High wisps */}
      <g fill="#FFFFFF" opacity="0.5" filter="url(#wp-wisp)">
        <ellipse cx="380" cy="130" rx="300" ry="26" transform="rotate(-8 380 130)" />
        <ellipse cx="1180" cy="90" rx="260" ry="20" transform="rotate(6 1180 90)" />
      </g>

      {/* Soft cumulus clouds */}
      <g fill="#FFFFFF" filter="url(#wp-soft)">
        <g opacity="0.92">
          <ellipse cx="1180" cy="420" rx="110" ry="46" />
          <ellipse cx="1250" cy="395" rx="80" ry="52" />
          <ellipse cx="1320" cy="425" rx="95" ry="40" />
        </g>
        <g opacity="0.8">
          <ellipse cx="1480" cy="470" rx="90" ry="34" />
          <ellipse cx="1535" cy="450" rx="60" ry="38" />
        </g>
        <g opacity="0.7">
          <ellipse cx="180" cy="330" rx="120" ry="34" />
          <ellipse cx="250" cy="310" rx="70" ry="36" />
        </g>
      </g>

      {/* The hill */}
      <path
        d="M0 560 C 260 420, 520 400, 760 470 S 1260 620, 1600 590 L 1600 1000 L 0 1000 Z"
        fill="url(#wp-hill)"
      />
      <path
        d="M0 560 C 260 420, 520 400, 760 470 S 1260 620, 1600 590 L 1600 1000 L 0 1000 Z"
        fill="url(#wp-sheen)"
      />
    </svg>
  )
}
