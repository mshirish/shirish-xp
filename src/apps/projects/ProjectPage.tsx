import { useEffect, type ReactNode } from "react"
import type { Project } from "../../data/projects"
import { site } from "../../data/site"
import { mediaSlides, secondaryGallery } from "./catalog"
import { CloudTabs } from "./diagram/CloudTabs"
import { ProjectBanner } from "./banner/ProjectBanner"
import { Gallery } from "./Gallery"
import heading from "./heading.module.css"
import { inWindowClick } from "./inWindowClick"
import { ExternalLink, PeopleList, TextWithPeopleLinked } from "./links"
import styles from "./ProjectPage.module.css"
import { ProjectVideo } from "./ProjectVideo"
import { warmUp } from "./warmup"

const copy = site.projectsPage

function Section({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <div className={heading.rule}>
        <h4 id={id} className={heading.heading}>
          {label}
        </h4>
      </div>
      {children}
    </section>
  )
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className={styles.bullets}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function DraftTag() {
  return <span className={styles.draft}>{copy.draft}</span>
}

interface ProjectPageProps {
  project: Project
  idPrefix: string
  paused?: boolean
  /** Back to the grid, inside the window (the breadcrumb's "Projects"). */
  onHome: () => void
}

/**
 * A project's page: breadcrumb, name and subtitle, then the media beside the summary, tech,
 * links and notes, then every section the data has.
 */
export function ProjectPage({ project, idPrefix, paused = false, onHome }: ProjectPageProps) {
  const { caseStudy, credits, video } = project
  const views = caseStudy?.cloud?.views ?? []
  const decisions = caseStudy?.cloud?.decisions ?? []
  const slides = mediaSlides(project, copy.media.screenshot)
  const extra = secondaryGallery(project)
  const id = (name: string) => `${idPrefix}-${project.slug}-${name}`

  // Wake a sleeping demo backend the first time its page is viewed this session.
  useEffect(() => warmUp(project.warmupUrl), [project.warmupUrl])

  return (
    <article className={styles.page} aria-labelledby={id("title")}>
      <nav aria-label={copy.breadcrumb} className={styles.breadcrumb}>
        <a href="#/projects" data-status={copy.address} onClick={(e) => inWindowClick(e, onHome)}>
          {copy.heading}
        </a>
        <span aria-hidden="true"> › </span>
        <span aria-current="page">{project.name}</span>
      </nav>

      <header className={styles.header}>
        <h3 id={id("title")} className={styles.title} tabIndex={-1} data-page-heading>
          {project.name}
          {project.draft && <DraftTag />}
        </h3>
        <p className={styles.subtitle}>{project.subtitle}</p>
      </header>

      <div className={styles.intro}>
        {/* The video, with the banner in its place until it plays, in a beveled frame */}
        <div className={styles.bevel}>
          {video ? (
            <ProjectVideo project={project} paused={paused} />
          ) : (
            <ProjectBanner project={project} className={styles.mediaFrame} />
          )}
        </div>

        <div className={styles.aside}>
          <p>{project.summary}</p>

          <ul className={styles.chips} aria-label={copy.sections.tech}>
            {project.tech.map((t) => (
              <li key={t} className={styles.chip}>
                {t}
              </li>
            ))}
          </ul>

          <div className={styles.links}>
            {project.demoUrl ? (
              <ExternalLink href={project.demoUrl} className={styles.button}>
                {copy.links.demo}
              </ExternalLink>
            ) : (
              <span className={`${styles.button} ${styles.soon}`}>{copy.links.demoSoon}</span>
            )}
            <ExternalLink href={project.repoUrl} className={styles.button}>
              {copy.links.repo}
            </ExternalLink>
            {project.extraLinks?.map((link) => (
              <ExternalLink key={link.href} href={link.href} className={styles.textLink}>
                {link.label}
              </ExternalLink>
            ))}
          </div>

          {(project.demoNote || project.wakeNote) && (
            <div className={styles.tooltip}>
              {[project.wakeNote, project.demoNote].filter(Boolean).map((note, i) => (
                <p key={i}>
                  {i === 0 && <strong>{copy.noteLabel} </strong>}
                  {note}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Screenshots under the video (DevPilot's captioned set, Levant's storefront) */}
      {slides.length > 0 && (
        <Section id={id("screenshots")} label={copy.sections.screenshots}>
          <Gallery key={project.slug} slides={slides} label={`${project.name} ${copy.sections.screenshots.toLowerCase()}`} />
        </Section>
      )}

      {/* 5. How it works */}
      {project.howItWorks && project.howItWorks.length > 0 && (
        <Section id={id("how")} label={copy.sections.howItWorks}>
          <ol className={styles.steps}>
            {project.howItWorks.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Section>
      )}

      {/* 6. Case study: overview, what I built */}
      {caseStudy && (
        <Section id={id("case")} label={copy.sections.caseStudy}>
          <h5 className={styles.subheading}>{copy.sections.overview}</h5>
          <p className={styles.body}>{caseStudy.overview}</p>
          {caseStudy.built.length > 0 && (
            <>
              <h5 className={styles.subheading}>{copy.sections.built}</h5>
              <BulletList items={caseStudy.built} />
            </>
          )}
        </Section>
      )}

      {/* 7. Architecture diagram, with tabs when there is more than one view */}
      {views.length > 0 && (
        <Section id={id("arch")} label={views.length > 1 ? copy.sections.cloud : copy.sections.architecture}>
          <CloudTabs key={project.slug} views={views} />
        </Section>
      )}

      {/* Captioned evidence that isn't the top media (Levant Table's AWS verification) */}
      {extra && (
        <Section id={id("gallery")} label={extra.title}>
          <Gallery key={`${project.slug}-extra`} slides={extra.slides} label={extra.title} />
        </Section>
      )}

      {/* 8. Decisions */}
      {decisions.length > 0 && (
        <Section id={id("decisions")} label={copy.sections.decisions}>
          <BulletList items={decisions} />
        </Section>
      )}

      {/* 9. Credits */}
      {credits && (
        <Section id={id("credits")} label={copy.sections.credits}>
          <p className={styles.body}>
            {credits.text} <PeopleList people={credits.people} linkClassName={styles.textLink} />.
          </p>
          {credits.detail && (
            <p className={styles.body}>
              <TextWithPeopleLinked text={credits.detail} people={credits.people} linkClassName={styles.textLink} />
            </p>
          )}
        </Section>
      )}

      {/* 10. Limitations */}
      {caseStudy?.limitations && caseStudy.limitations.length > 0 && (
        <Section id={id("limits")} label={copy.sections.limitations}>
          <BulletList items={caseStudy.limitations} />
        </Section>
      )}
    </article>
  )
}
