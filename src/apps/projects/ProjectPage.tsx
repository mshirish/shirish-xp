import { useEffect, type ReactNode } from "react"
import type { Project } from "../../data/projects"
import { site } from "../../data/site"
import { mediaSlides, secondaryGallery } from "./catalog"
import { CloudTabs } from "./diagram/CloudTabs"
import { Gallery } from "./Gallery"
import { ExternalLink, PeopleList, TextWithPeopleLinked } from "./links"
import styles from "./ProjectPage.module.css"
import { warmUp } from "./warmup"

const copy = site.projectsPage

function Section({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h4 id={id} className={styles.eyebrow}>
        {label}
      </h4>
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

/** A project's page: every field the data has, in the order of Prompt 6. */
export function ProjectPage({ project, idPrefix }: { project: Project; idPrefix: string }) {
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
      {/* 1. Media */}
      {video ? (
        <figure className={styles.media}>
          <div className={styles.mediaBox} style={{ aspectRatio: video.aspect ?? "16/10" }}>
            {/* No autoplay: the visitor starts it (some videos have sound). */}
            <video
              src={video.src}
              poster={video.poster}
              aria-label={video.description}
              controls
              playsInline
              preload="none"
              className={styles.video}
            />
          </div>
          {video.note && <figcaption className={styles.galleryCaption}>{video.note}</figcaption>}
        </figure>
      ) : (
        <Gallery key={project.slug} slides={slides} label={`${project.name} ${copy.media.gallery.toLowerCase()}`} />
      )}

      {/* 2. Name, subtitle, highlight */}
      <header className={styles.header}>
        <h3 id={id("title")} className={styles.title} tabIndex={-1} data-page-heading>
          {project.name}
          {project.draft && <DraftTag />}
        </h3>
        <p className={styles.subtitle}>{project.subtitle}</p>
        {project.highlight && <p className={styles.highlight}>{project.highlight}</p>}
      </header>

      {/* 3. Tech chips */}
      <ul className={styles.chips} aria-label={copy.sections.tech}>
        {project.tech.map((t) => (
          <li key={t} className={styles.chip}>
            {t}
          </li>
        ))}
      </ul>

      {/* 4. Links, then demo and wake notes */}
      <div className={styles.links}>
        {project.demoUrl ? (
          <ExternalLink href={project.demoUrl} className={styles.primaryButton}>
            {copy.links.demo}
          </ExternalLink>
        ) : (
          <span className={styles.soonButton}>{copy.links.demoSoon}</span>
        )}
        <ExternalLink href={project.repoUrl} className={styles.secondaryButton}>
          {copy.links.repo}
        </ExternalLink>
        {project.extraLinks?.map((link) => (
          <ExternalLink key={link.href} href={link.href} className={styles.textLink}>
            {link.label}
          </ExternalLink>
        ))}
      </div>
      {project.demoNote && <p className={styles.note}>{project.demoNote}</p>}
      {project.wakeNote && <p className={`${styles.note} ${styles.wake}`}>{project.wakeNote}</p>}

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
