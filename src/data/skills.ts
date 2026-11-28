import type { IconType } from "react-icons"
// Simple Icons removed the AWS and C# logos at the trademark owners' request, so those
// two come from Font Awesome (FaAws) and Tabler (TbBrandCSharp) instead.
import { FaAws } from "react-icons/fa"
import { TbBrandCSharp } from "react-icons/tb"
import {
  SiDocker,
  SiGithub,
  SiGithubactions,
  SiGnubash,
  SiJavascript,
  SiKubernetes,
  SiLinux,
  SiPostgresql,
  SiPython,
  SiTerraform,
} from "react-icons/si"

export interface SkillItem {
  name: string
  icon: IconType
  /** Icon color on hover. At least 3:1 against the surface #18181C. */
  color: string
  /** Icon color on light OS surfaces (task panes) when `color` is too pale there. At least 3:1 against #D6DFF7. */
  colorOnLight?: string
}

export interface SkillGroup {
  label: string
  items: SkillItem[]
}

// Adding a skill: one line in its group (plus its icon import). Contrast vs #18181C in comments.
export const skillGroups: SkillGroup[] = [
  {
    label: "Cloud & DevOps",
    items: [
      { name: "AWS", icon: FaAws, color: "#FF9900", colorOnLight: "#B35F00" }, // 8.27:1
      { name: "Terraform", icon: SiTerraform, color: "#8651C1" }, // brand #7B42BC is 2.82:1; lightened to 3.34:1
      { name: "Docker", icon: SiDocker, color: "#2496ED", colorOnLight: "#1475C2" }, // 5.61:1
      { name: "Kubernetes", icon: SiKubernetes, color: "#326CE5" }, // 3.72:1
      { name: "GitHub Actions", icon: SiGithubactions, color: "#2088FF" }, // 5.08:1
      { name: "Linux", icon: SiLinux, color: "#FCC624", colorOnLight: "#222222" }, // 11.16:1
    ],
  },
  {
    label: "Languages",
    items: [
      { name: "Python", icon: SiPython, color: "#3776AB" }, // 3.66:1
      { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E", colorOnLight: "#7A6A00" }, // 13.09:1
      { name: "C#", icon: TbBrandCSharp, color: "#9B4F96" }, // 3.33:1
      { name: "Bash", icon: SiGnubash, color: "#4EAA25", colorOnLight: "#2F7A12" }, // 5.99:1
    ],
  },
  {
    label: "Data & tools",
    items: [
      { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1" }, // 3.65:1
      { name: "GitHub", icon: SiGithub, color: "#F2F2EF", colorOnLight: "#181717" }, // text color; brand black would vanish. 15.78:1
    ],
  },
]
