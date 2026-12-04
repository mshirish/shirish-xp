import { lazy, type ComponentType, type LazyExoticComponent } from "react"
import type { PhoneAppId } from "../../apps/appData"
import { AboutIcon, CalculatorIcon, GlossaryIcon, MailIcon, PhotosIcon, ProjectsIcon, ResumeIcon } from "../icons/icons"

export interface PhoneAppProps {
  app: PhoneAppId
}

export interface PhoneAppUi {
  icon: ComponentType
  /** The app: a NavStack of its screens. Lazy, so each app is its own chunk. */
  screen: LazyExoticComponent<ComponentType<PhoneAppProps>>
}

// Each app is its own chunk, loaded when it's first opened.
const Projects = lazy(() => import("./projects/ProjectsApp"))
const About = lazy(() => import("./about/AboutApp"))
const Resume = lazy(() => import("./resume/ResumeApp"))
const Glossary = lazy(() => import("./glossary/GlossaryApp"))
const Photos = lazy(() => import("./photos/PhotosApp"))
const Calculator = lazy(() => import("./calculator/CalculatorApp"))
const Mail = lazy(() => import("./mail/MailApp"))

/**
 * The phone's half of the registry: each app's icon and screen. The shared half (label,
 * dock or grid, order) is `phoneApps` in src/apps/appData.ts; it stays free of UI so the
 * desktop bundle never carries phone code and the phone never carries desktop code.
 */
export const phoneAppUi: Record<PhoneAppId, PhoneAppUi> = {
  projects: { icon: ProjectsIcon, screen: Projects },
  about: { icon: AboutIcon, screen: About },
  resume: { icon: ResumeIcon, screen: Resume },
  contact: { icon: MailIcon, screen: Mail },
  glossary: { icon: GlossaryIcon, screen: Glossary },
  pictures: { icon: PhotosIcon, screen: Photos },
  calculator: { icon: CalculatorIcon, screen: Calculator },
}
