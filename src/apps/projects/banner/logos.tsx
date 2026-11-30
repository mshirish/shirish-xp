import { useId } from "react"
import type { ProjectBanner } from "../../../data/projects"

/*
 * Project logos for the banners, redrawn from each project's own repo:
 * - DevPilot: the colour variant of client/components/icons/devpilot-icon.tsx (github.com/mshirish/DevPilot).
 * - CityFix AI: the pin and skyline from public/logo.svg (github.com/adnannazirahmed/CityFixAI),
 *   without its card background, sparkle badge or wordmark.
 */

function DevPilotLogo() {
  return (
    <svg viewBox="0 0 64 64" fill="none" style={{ width: "calc(52 * var(--u))", height: "calc(52 * var(--u))" }}>
      <rect width="64" height="64" rx="15" fill="#0D9488" />
      <path d="M22 30l7 7-7 7" stroke="#FFFFFF" strokeWidth="3.25" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M33 44h15" stroke="#FFFFFF" strokeWidth="3.25" strokeLinecap="round" />
      <rect x="47" y="42.25" width="3" height="3.5" rx="0.75" fill="#FFFFFF" />
    </svg>
  )
}

function CityFixLogo() {
  // The pin spans x 72–228, y 30–222 in the source's 300×340 viewBox.
  const pin = `${useId()}-pin`
  return (
    <svg viewBox="70 28 160 196" fill="none" style={{ width: "calc(49 * var(--u))", height: "calc(60 * var(--u))" }}>
      <defs>
        <linearGradient id={pin} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <path d="M150 222C128 196 72 160 72 108a78 78 0 1 1 156 0c0 52-56 88-78 114Z" fill={`url(#${pin})`} />
      <circle cx="150" cy="108" r="57" fill="#FFFFFF" />
      <rect x="97" y="100" width="13" height="26" rx="2" fill="#93C5FD" />
      <rect x="114" y="91" width="13" height="35" rx="2" fill="#3B82F6" />
      <rect x="132" y="82" width="16" height="44" rx="2" fill="#1D4ED8" />
      <rect x="153" y="88" width="14" height="38" rx="2" fill="#2563EB" />
      <rect x="172" y="98" width="12" height="28" rx="2" fill="#60A5FA" />
      <g fill="#FFFFFF" opacity="0.75">
        <rect x="117" y="95" width="4" height="4" rx="0.5" />
        <rect x="117" y="102" width="4" height="4" rx="0.5" />
        <rect x="135" y="86" width="4" height="4" rx="0.5" />
        <rect x="141" y="86" width="4" height="4" rx="0.5" />
        <rect x="135" y="94" width="4" height="4" rx="0.5" />
        <rect x="141" y="94" width="4" height="4" rx="0.5" />
        <rect x="156" y="92" width="4" height="4" rx="0.5" />
        <rect x="156" y="100" width="4" height="4" rx="0.5" />
      </g>
      <rect x="93" y="126" width="94" height="3" rx="1.5" fill="#BFDBFE" />
    </svg>
  )
}

/** The logo left of a banner's name. */
export function BannerLogo({ logo }: { logo: NonNullable<ProjectBanner["logo"]> }) {
  return logo === "devpilot" ? <DevPilotLogo /> : <CityFixLogo />
}
