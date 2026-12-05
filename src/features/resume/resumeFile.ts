import { resumeVersions, type ResumeVersion } from "../../data/resume"

/** The version for an id, falling back to the default (first) version. */
export function findVersion(id: string | undefined): ResumeVersion {
  const fallback = resumeVersions[0]
  if (!fallback) throw new Error("No resume versions in src/data/resume.ts")
  return resumeVersions.find((v) => v.id === id) ?? fallback
}

/** Public URL of a version's PDF, e.g. `/resume/Shirish%20Maharjan%20Resume%20-%20Full%20Stack.pdf`. */
export function resumeUrl(version: ResumeVersion, base = "/"): string {
  const root = base.endsWith("/") ? base : `${base}/`
  return `${root}resume/${encodeURIComponent(version.file)}`
}

/** Viewer parameters for the embedded PDF: fit to width, no browser PDF toolbar or side panel. */
export const EMBED_PARAMS = "#toolbar=0&navpanes=0&view=FitH"

/**
 * True when the response is the PDF itself. A missing file can come back as the
 * SPA's index.html (dev, preview) or an error page (CloudFront), so check the type.
 */
export function isPdfResponse(res: Pick<Response, "ok" | "headers">): boolean {
  return res.ok && (res.headers.get("content-type") ?? "").includes("application/pdf")
}
