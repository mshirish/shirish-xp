import { useState } from "react"
import { AboutIcon } from "../../assets/icons/AboutIcon"
import { AboutIllustration } from "../../assets/icons/AboutIllustration"
import { CertificateIcon } from "../../assets/icons/CertificateIcon"
import { NavArrowIcon } from "../../assets/icons/NavArrowIcon"
import { ProjectsIcon } from "../../assets/icons/ProjectsIcon"
import { ResumeIcon } from "../../assets/icons/ResumeIcon"
import { certifications } from "../../data/certifications"
import { education } from "../../data/education"
import { experience } from "../../data/experience"
import { links } from "../../data/links"
import { site } from "../../data/site"
import { skillGroups } from "../../data/skills"
import { TermLabel, TermToken } from "../../os/glossary/Term"
import { LinkButton } from "../../os/richtext/LinkButton"
import { RichText } from "../../os/richtext/RichText"
import {
  AddressBar,
  MenuBar,
  StatusBar,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  type MenuDef,
} from "../../os/window/explorer/ExplorerChrome"
import { TaskBox, TaskPane } from "../../os/window/explorer/TaskPane"
import { useWindowsStore } from "../../store/windows"
import { isAppId, type AppProps } from "../registry"
import styles from "./AboutApp.module.css"

type PaneId = "social" | "skills" | "certifications"
const ALL_OPEN: Record<PaneId, boolean> = { social: true, skills: true, certifications: true }
const ALL_CLOSED: Record<PaneId, boolean> = { social: false, skills: false, certifications: false }

const copy = site.about

/** About Me: an Explorer-style window with a task pane and the bio on a blue page. */
export default function AboutApp({ windowId }: AppProps) {
  const openApp = useWindowsStore((s) => s.open)
  const closeWindow = useWindowsStore((s) => s.close)
  const [panes, setPanes] = useState(ALL_OPEN)
  const toggle = (id: PaneId) => setPanes((p) => ({ ...p, [id]: !p[id] }))

  const menus: MenuDef[] = [
    { label: "File", entries: [{ label: "Close", onSelect: () => closeWindow(windowId) }] },
    {
      label: "View",
      entries: [
        { label: "Expand all", onSelect: () => setPanes(ALL_OPEN) },
        { label: "Collapse all", onSelect: () => setPanes(ALL_CLOSED) },
      ],
    },
    { label: "Help", entries: [], disabled: true },
  ]

  return (
    <div className={styles.app}>
      <MenuBar menus={menus} />
      <Toolbar label="About Me toolbar">
        {/* One page, so there is no history: Back and Forward stay greyed, as in XP. */}
        <ToolbarButton icon={<NavArrowIcon direction="back" disabled />} label="Back" disabled />
        <ToolbarButton icon={<NavArrowIcon direction="forward" disabled />} label="Forward" disabled />
        <ToolbarSeparator />
        <ToolbarButton icon={<ProjectsIcon size={24} />} label="My Projects" onClick={() => openApp("projects")} />
        <ToolbarButton icon={<ResumeIcon size={24} />} label="My Resume" onClick={() => openApp("resume")} />
      </Toolbar>
      <AddressBar icon={<AboutIcon size={16} />} value={copy.address} />

      <div className={styles.content}>
        <TaskPane label="About Me details">
          <TaskBox title={copy.panes.social} open={panes.social} onToggle={() => toggle("social")} special>
            <ul className={styles.list}>
              {links.map(({ id, label, href, icon: Icon, color }) => (
                <li key={id}>
                  <a
                    className={styles.paneLink}
                    href={href}
                    {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    <Icon size={14} color={color} aria-hidden="true" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </TaskBox>

          <TaskBox title={copy.panes.skills} open={panes.skills} onToggle={() => toggle("skills")}>
            {skillGroups.map((group) => (
              <div key={group.label} className={styles.skillGroup}>
                <h4 className={styles.groupLabel}>{group.label}</h4>
                <ul className={styles.list}>
                  {group.items.map(({ name, icon: Icon, color, colorOnLight }) => (
                    <li key={name} className={styles.paneItem}>
                      <Icon size={14} color={colorOnLight ?? color} aria-hidden="true" />
                      <TermLabel name={name} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </TaskBox>

          <TaskBox
            title={copy.panes.certifications}
            open={panes.certifications}
            onToggle={() => toggle("certifications")}
          >
            <ul className={styles.list}>
              {certifications.map((cert) => (
                <li key={cert.name} className={styles.cert}>
                  {cert.badge ? (
                    <img src={cert.badge} alt="" width={64} height={64} className={styles.badge} loading="lazy" />
                  ) : (
                    <CertificateIcon size={64} className={styles.badge} />
                  )}
                  <span className={styles.certName}>{cert.name}</span>
                  <span className={styles.certIssuer}>
                    {cert.issuer}
                    {cert.date && ` · ${cert.date}`}
                  </span>
                  <a className={styles.paneLink} href={cert.credentialUrl} target="_blank" rel="noreferrer">
                    {copy.panes.credentialLink}
                    <span className="visually-hidden"> for {cert.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </TaskBox>
        </TaskPane>

        <div className={styles.pageFrame}>
          <AboutIcon size={360} className={styles.watermark} />
          <article className={styles.page} aria-label={copy.heading}>
            <div className={styles.pageInner}>
              <h3 className={styles.heading}>{copy.heading}</h3>

              {copy.paragraphs.map((p) => (
                <div key={p.text} className={styles.paragraph}>
                  <AboutIllustration name={p.illustration} size={56} className={styles.illustration} />
                  <p>
                    <RichText
                      text={p.text}
                      renderLink={(link) => {
                        if (link.kind === "term") return <TermToken id={link.target} label={link.label} />
                        // project:<slug> opens My Projects on that page, like #/projects/<slug>.
                        if (link.kind === "project") {
                          return (
                            <LinkButton className={styles.inlineLink} onClick={() => openApp("projects", { slug: link.target })}>
                              {link.label}
                            </LinkButton>
                          )
                        }
                        const appId = link.target
                        if (isAppId(appId)) {
                          return (
                            <LinkButton className={styles.inlineLink} onClick={() => openApp(appId)}>
                              {link.label}
                            </LinkButton>
                          )
                        }
                        return link.label
                      }}
                    />
                  </p>
                </div>
              ))}

              <section className={styles.section} aria-labelledby={`${windowId}-experience`}>
                <h4 id={`${windowId}-experience`} className={styles.sectionHeading}>
                  {copy.sections.experience}
                </h4>
                <ol className={styles.timeline}>
                  {experience.map((job) => (
                    <li key={job.company} className={styles.entry}>
                      <h5 className={styles.entryTitle}>
                        {job.companyHref ? (
                          <a href={job.companyHref} target="_blank" rel="noreferrer">
                            {job.company}
                          </a>
                        ) : (
                          job.company
                        )}
                        <span className={styles.entryMeta}>{job.location}</span>
                      </h5>
                      <ol className={styles.roles}>
                        {job.roles.map((role) => (
                          <li key={role.title} className={styles.role}>
                            <p className={styles.roleTitle}>
                              {role.title}
                              <span className={styles.entryMeta}>
                                {role.start} – {role.end}
                              </span>
                            </p>
                            <p className={styles.roleSummary}>{role.summary}</p>
                          </li>
                        ))}
                      </ol>
                    </li>
                  ))}
                </ol>
              </section>

              <section className={styles.section} aria-labelledby={`${windowId}-education`}>
                <h4 id={`${windowId}-education`} className={styles.sectionHeading}>
                  {copy.sections.education}
                </h4>
                <ol className={styles.timeline}>
                  {education.map((edu) => (
                    <li key={edu.degree} className={styles.entry}>
                      <h5 className={styles.entryTitle}>
                        {edu.degree}
                        <span className={styles.entryMeta}>{edu.date}</span>
                      </h5>
                      <p className={styles.roleSummary}>
                        <a href={edu.schoolHref} target="_blank" rel="noreferrer">
                          {edu.school}
                        </a>
                        , {edu.location}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </article>
        </div>
      </div>

      <StatusBar>{copy.status}</StatusBar>
    </div>
  )
}
