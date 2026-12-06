import { format } from "../../data/format"
import { site } from "../../data/site"

/** Which release this is; both unset outside release builds. */
export interface BuildInfo {
  sha?: string
  date?: string
}

export const buildInfo: BuildInfo = {
  sha: import.meta.env.VITE_BUILD_SHA,
  date: import.meta.env.VITE_BUILD_DATE,
}

/** `ver`: "Shirish XP [Version 2026-12-05 (2fd874c)]" in a release, the banner's line otherwise. */
export function versionLine({ sha, date }: BuildInfo): string {
  if (!sha || !date) return site.cmd.banner[0] ?? ""
  return format(site.cmd.releaseVersion, { date, sha: sha.slice(0, 7) })
}
