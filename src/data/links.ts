import type { IconType } from "react-icons"
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa"

export interface LinkItem {
  id: "github" | "linkedin" | "email"
  label: string
  href: string
  icon: IconType
  /** Icon color on light OS surfaces (Start menu, task panes). */
  color: string
}

// Order is the order they appear in the Start menu.
export const links: LinkItem[] = [
  { id: "github", label: "GitHub", href: "https://github.com/mshirish", icon: FaGithub, color: "#181717" },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/shirish-maharjan-9806a3239",
    icon: FaLinkedin,
    color: "#0A66C2",
  },
  { id: "email", label: "Email", href: "mailto:mshirish2002@gmail.com", icon: FaEnvelope, color: "#C77700" },
]
