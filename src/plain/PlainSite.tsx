import { useEffect } from "react"
import { ProjectBanner } from "../apps/projects/banner/ProjectBanner"
import { resumeUrl } from "../features/resume/resumeFile"
import { avatarImage } from "../data/avatar"
import { certifications } from "../data/certifications"
import { format } from "../data/format"
import { glossary } from "../data/glossary"
import { findTermById } from "../features/glossary/match"
import { education } from "../data/education"
import { experience } from "../data/experience"
import { links } from "../data/links"
import { projects } from "../data/projects"
import { resumeVersions } from "../data/resume"
import { site } from "../data/site"
import { CertificateIcon } from "../assets/icons/CertificateIcon"
import { BrandMark } from "../os/brand/BrandMark"
import { ExternalLink, Link } from "../os/links/ExternalLink"
import { RichText } from "../os/richtext/RichText"
import type { Segment } from "../features/richtext/parse"
import { sectionForHash } from "./sectionForHash"
import styles from "./PlainSite.module.css"

const copy = site.plain
const SECTIONS = ["projects", "experience", "education", "certifications", "contact", "resume", "glossary"] as const

/** Sections an `app:<id>` link in the copy jumps to; other apps show as plain text. */
const APP_SECTIONS: Partial<Record<string, (typeof SECTIONS)[number]>> = {
  projects: "projects",
  contact: "contact",
  resume: "resume",
}

/** An in-text link from the copy, as an anchor to its section on this page. */
function sectionLink(link: Extract<Segment, { type: "link" }>) {
  const id =
    link.kind === "project"
      ? projects.some((p) => p.slug === link.target) && `project-${link.target}`
      : link.kind === "term"
        ? findTermById(link.target) && `term-${link.target}`
        : APP_SECTIONS[link.target]
  return id ? <a href={`#${id}`}>{link.label}</a> : link.label
}

const GLOSSARY_AZ = [...glossary].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }))

/** A link from `links.ts`; mailto opens in place, the rest in a new tab. */
function SocialLink({ link }: { link: (typeof links)[number] }) {
  const Icon = link.icon
  return (
    <Link href={link.href} className={styles.social} arrow>
      <Icon aria-hidden="true" className={styles.socialIcon} />
      {link.label}
    </Link>
  )
}

/**
 * The one-column portfolio: shown below 900px wide, and prerendered into index.html
 * at build time for crawlers and no-JS visitors (CLAUDE.md → Small screens, SEO).
 * Built only from `src/data`.
 */
export function PlainSite() {
  // A deep link (`#/projects/devpilot`) scrolls to the matching section.
  useEffect(() => {
    const id = sectionForHash(window.location.hash)
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  // The banners' fonts live with My Projects; fetch them only when PlainSite shows.
  useEffect(() => {
    void import("../apps/projects/banner/fonts")
  }, [])

  return (
    <div className={styles.page}>
      <a href="#main" className={styles.skip}>
        {copy.skipLink}
      </a>

      <p className={styles.banner}>{copy.banner}</p>

      <header className={styles.hero}>
        <BrandMark size={56} className={styles.mark} />
        <div className={styles.identity}>
          <img {...avatarImage(128)} alt="" className={styles.photo} />
          <div>
            <h1 className={styles.name}>{site.name}</h1>
            <p className={styles.role}>{site.role}</p>
          </div>
        </div>
        <p className={styles.meta}>
          {site.location} · {site.status}
        </p>
        <p className={styles.bio}>{site.bio}</p>
        {site.about.paragraphs
          .filter((p) => !p.intro)
          .map((p) => (
            <p key={p.text} className={styles.about}>
              <RichText text={p.text} renderLink={sectionLink} />
            </p>
          ))}
        <ul className={styles.socials}>
          {links.map((link) => (
            <li key={link.id}>
              <SocialLink link={link} />
            </li>
          ))}
        </ul>
      </header>

      <nav aria-label={copy.nav} className={styles.nav}>
        <ul>
          {SECTIONS.map((id) => (
            <li key={id}>
              <a href={`#${id}`}>{copy.sections[id]}</a>
            </li>
          ))}
        </ul>
      </nav>

      <main id="main" tabIndex={-1} className={styles.main}>
        <section id="projects" aria-labelledby="projects-title" className={styles.section}>
          <h2 id="projects-title">{copy.sections.projects}</h2>
          {projects.map((project) => {
            return (
              <article key={project.slug} id={`project-${project.slug}`} className={styles.project}>
                <ProjectBanner project={project} className={styles.thumb} />
                <h3 className={styles.projectName}>
                  {project.name}
                  {project.draft && <span className={styles.draft}>{site.projectsPage.draft}</span>}
                </h3>
                <p className={styles.categories}>
                  {project.categories.map((c) => site.projectsPage.filters[c]).join(" · ")}
                </p>
                {project.highlight && <p className={styles.highlight}>{project.highlight}</p>}
                <p className={styles.subtitle}>{project.subtitle}</p>
                <p>
                  <RichText text={project.summary} renderLink={sectionLink} />
                </p>
                <h4 className="visually-hidden">{copy.project.tech}</h4>
                <ul className={styles.chips}>
                  {project.tech.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <p className={styles.projectLinks}>
                  {project.demoUrl && (
                    <ExternalLink arrow href={project.demoUrl}>
                      {copy.project.demo}
                    </ExternalLink>
                  )}
                  <ExternalLink arrow href={project.repoUrl}>
                    {copy.project.repo}
                  </ExternalLink>
                </p>
                {project.demoUrl && project.wakeNote && <p className={styles.note}>{project.wakeNote}</p>}
              </article>
            )
          })}
        </section>

        <section id="experience" aria-labelledby="experience-title" className={styles.section}>
          <h2 id="experience-title">{copy.sections.experience}</h2>
          {experience.map((item) => (
            <article key={item.company} className={styles.entry}>
              <h3>
                {item.companyHref ? (
                  <ExternalLink arrow href={item.companyHref}>
                    {item.company}
                  </ExternalLink>
                ) : (
                  item.company
                )}
              </h3>
              <p className={styles.note}>{item.location}</p>
              {item.roles.map((role) => (
                <div key={role.title} className={styles.position}>
                  <h4>{role.title}</h4>
                  <p className={styles.note}>
                    {role.start} – {role.end}
                  </p>
                  <p>{role.summary}</p>
                </div>
              ))}
            </article>
          ))}
        </section>

        <section id="education" aria-labelledby="education-title" className={styles.section}>
          <h2 id="education-title">{copy.sections.education}</h2>
          {education.map((item) => (
            <article key={item.degree} className={styles.entry}>
              <h3>{item.degree}</h3>
              <p>
                <ExternalLink arrow href={item.schoolHref}>
                  {item.school}
                </ExternalLink>
              </p>
              <p className={styles.note}>
                {item.location} · {item.date}
              </p>
            </article>
          ))}
        </section>

        <section id="certifications" aria-labelledby="certifications-title" className={styles.section}>
          <h2 id="certifications-title">{copy.sections.certifications}</h2>
          <ul className={styles.certs}>
            {certifications.map((cert) => (
              <li key={cert.name} className={styles.cert}>
                {cert.badge ? (
                  <img src={cert.badge} alt="" width={64} height={64} loading="lazy" decoding="async" />
                ) : (
                  <CertificateIcon size={64} className={styles.certIcon} />
                )}
                <div>
                  <p className={styles.certName}>{cert.name}</p>
                  <p className={styles.note}>
                    {cert.issuer}
                    {cert.date && ` · ${cert.date}`}
                  </p>
                  <ExternalLink arrow href={cert.credentialUrl}>
                    {copy.credentialLink}
                  </ExternalLink>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" aria-labelledby="contact-title" className={styles.section}>
          <h2 id="contact-title">{copy.sections.contact}</h2>
          <p>{site.contactHeadline}</p>
          <ul className={styles.socials}>
            {links.map((link) => (
              <li key={link.id}>
                <SocialLink link={link} />
              </li>
            ))}
          </ul>
        </section>

        <section id="resume" aria-labelledby="resume-title" className={styles.section}>
          <h2 id="resume-title">{copy.sections.resume}</h2>
          <p>{copy.resumeIntro}</p>
          <ul className={styles.resumes}>
            {resumeVersions.map((version) => (
              <li key={version.id}>
                <a href={resumeUrl(version)} download>
                  {format(copy.resumeLink, { version: version.label })}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="glossary" aria-labelledby="glossary-title" className={styles.section}>
          <h2 id="glossary-title">{copy.sections.glossary}</h2>
          <p>{copy.glossaryIntro}</p>
          <dl className={styles.glossary}>
            {GLOSSARY_AZ.map((t) => (
              <div key={t.id} id={`term-${t.id}`} className={styles.term}>
                <dt className={styles.termName}>{t.term}</dt>
                <dd>
                  {t.short}{" "}
                  <ExternalLink arrow href={t.docsUrl}>
                    {copy.glossaryDocs}
                    <span className="visually-hidden"> for {t.term}</span>
                  </ExternalLink>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>{site.name}</p>
      </footer>
    </div>
  )
}
