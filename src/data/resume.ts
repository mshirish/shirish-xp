export interface ResumeVersion {
  id: "software-engineer" | "full-stack"
  /** Label in the version picker */
  label: string
  /** File name under `public/resume/` */
  file: string
}

/** Resume versions. The first one is the default. */
export const resumeVersions: ResumeVersion[] = [
  { id: "software-engineer", label: "Software Engineer", file: "Shirish Maharjan Resume - Software Engineer.pdf" },
  { id: "full-stack", label: "Full Stack", file: "Shirish Maharjan Resume - Full Stack.pdf" },
]
