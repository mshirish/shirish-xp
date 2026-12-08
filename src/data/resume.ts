export interface ResumeVersion {
  id: "cloud-support"
  /** Label in the version picker */
  label: string
  /** File name under `public/resume/` */
  file: string
}

/**
 * Resume versions. The first one is the default. With one version the desktop hides the version
 * picker and the phone shows a single row; add an entry (and its id above) to bring them back.
 * The PDF must never carry a phone number (CLAUDE.md).
 */
export const resumeVersions: ResumeVersion[] = [
  { id: "cloud-support", label: "Cloud Support Associate", file: "shirish-maharjan-resume.pdf" },
]
