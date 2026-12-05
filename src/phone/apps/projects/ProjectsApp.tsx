import { Fragment, useEffect, useId, useState, type ReactNode } from "react"
import { phoneAppsById } from "../../../apps/appData"
import { format } from "../../../data/format"
import { projects, type Project } from "../../../data/projects"
import { site } from "../../../data/site"
import {
  FILTERS,
  filterProjects,
  findProject,
  mediaSlides,
  placing,
  secondaryGallery,
  type Filter,
} from "../../../features/projects/catalog"
import { joinSeparator, linkPeople } from "../../../features/projects/people"
import { warmUp } from "../../../features/projects/warmup"
import { RichText } from "../../content/RichText"
import { TermPill } from "../../content/Term"
import { NavStack } from "../../nav/NavStack"
import { Screen } from "../../nav/Screen"
import { usePhoneStore, type ScreenEntry } from "../../store/phone"
import { ActionSheet } from "../../ui/ActionSheet"
import { GlossyButton, GlossyLink } from "../../ui/GlossyButton"
import { Cell, GroupedList, SectionHeader } from "../../ui/GroupedList"
import { NavButton } from "../../ui/NavBar"
import { NewTabLink } from "../../ui/NewTabLink"
import { SearchBar } from "../../ui/SearchBar"
import type { PhoneAppProps } from "../index"
import { Banner } from "./Banner"
import { Diagram } from "./Diagram"
import { Gallery } from "./Gallery"
import { ProjectVideo } from "./ProjectVideo"
import styles from "./ProjectsApp.module.css"

const copy = site.projectsPage
const label = phoneAppsById.projects.label

/** Projects on the phone: a searchable, filterable list, and a page per project. */
export default function ProjectsApp({ app }: PhoneAppProps) {
  const renderScreen = (entry: ScreenEntry) =>
    entry.name === "root" ? <ProjectList /> : <ProjectPage slug={entry.slug ?? ""} entryKey={entry.key} />
  return <NavStack app={app} renderScreen={renderScreen} />
}

const countText = (n: number) => format(n === 1 ? copy.count.one : copy.count.other, { count: n })

function DraftTag({ project }: { project: Project }) {
  return project.draft ? <span className={styles.draft}>{copy.draft}</span> : null
}

function ProjectList() {
  const push = usePhoneStore((s) => s.push)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [filterOpen, setFilterOpen] = useState(false)
  const list = filterProjects(projects, filter, query)

  return (
    <Screen
      title={label}
      right={
        <NavButton aria-haspopup="dialog" onClick={() => setFilterOpen(true)}>
          Filter
        </NavButton>
      }
      toolbar={<SearchBar value={query} onChange={setQuery} placeholder={copy.search.placeholder} />}
    >
      {list.length === 0 ? (
        <div className={styles.empty}>
          <p>{copy.empty}</p>
          <GlossyButton
            onClick={() => {
              setQuery("")
              setFilter("all")
            }}
          >
            {copy.showAll}
          </GlossyButton>
        </div>
      ) : (
        <GroupedList
          header={copy.filters[filter]}
          footer={
            <span role="status">
              {countText(list.length)} · {site.phone.projects.hint}
            </span>
          }
        >
          {list.map((project) => (
            <Cell
              key={project.slug}
              leading={<Banner project={project} mini />}
              title={
                <>
                  {project.name}
                  <DraftTag project={project} />
                </>
              }
              subtitle={[...project.categories.map((c) => copy.filters[c]), placing(project)]
                .filter(Boolean)
                .join(" · ")}
              chevron
              onPress={() => push("detail", project.slug)}
            />
          ))}
        </GroupedList>
      )}

      {filterOpen && (
        <ActionSheet
          title={copy.filtersLabel}
          actions={FILTERS.map((f) => ({
            label: `${copy.filters[f]} (${filterProjects(projects, f, "").length})`,
            checked: f === filter,
            onSelect: () => setFilter(f),
          }))}
          onClose={() => setFilterOpen(false)}
        />
      )}
    </Screen>
  )
}

/** A heading on the pinstripes and a white box: for content that isn't a list of rows. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section className={styles.section} aria-labelledby={id}>
      <SectionHeader id={id}>{title}</SectionHeader>
      <div className={styles.box}>{children}</div>
    </section>
  )
}

/** Rows of copy (What I built, Design decisions, Limitations). */
function Rows({ header, items, numbered = false }: { header: string; items: readonly string[]; numbered?: boolean }) {
  if (items.length === 0) return null
  return (
    <GroupedList header={header}>
      {items.map((item, i) => (
        <Cell key={item}>
          <span className={styles.prose}>
            {numbered && <strong className={styles.step}>{i + 1}.</strong>}
            <RichText text={item} />
          </span>
        </Cell>
      ))}
    </GroupedList>
  )
}

function ProjectPage({ slug, entryKey }: { slug: string; entryKey: number }) {
  const pop = usePhoneStore((s) => s.pop)
  const project = findProject(slug)

  // Wake a sleeping demo backend the first time its page is viewed this session.
  const warmupUrl = project?.warmupUrl
  useEffect(() => warmUp(warmupUrl), [warmupUrl])

  if (!project) {
    return (
      <Screen title={label} back={label}>
        <div className={styles.empty}>
          <p>{copy.notFound.body}</p>
          <GlossyButton onClick={pop}>{copy.notFound.link}</GlossyButton>
        </div>
      </Screen>
    )
  }

  const { caseStudy, credits, video } = project
  const views = caseStudy?.cloud?.views ?? []
  const slides = mediaSlides(project, copy.media.screenshot)
  const extra = secondaryGallery(project)
  const notes = [project.wakeNote, project.demoNote].filter(Boolean)

  return (
    <Screen title={project.name} back={label}>
      <div className={styles.intro}>
        {video ? (
          <ProjectVideo project={project} video={video} entryKey={entryKey} />
        ) : (
          <Banner project={project} className={styles.mediaFrame} />
        )}
        <h2 className={styles.title}>
          {project.name}
          <DraftTag project={project} />
        </h2>
        <p className={styles.subtitle}>{project.subtitle}</p>
        <div className={styles.buttons}>
          {project.demoUrl && (
            <GlossyLink variant="blue" href={project.demoUrl}>
              {copy.links.demo}
            </GlossyLink>
          )}
          <GlossyLink href={project.repoUrl}>{site.phone.projects.viewCode}</GlossyLink>
        </div>
      </div>

      {(notes.length > 0 || project.extraLinks) && (
        <GroupedList>
          {notes.length > 0 && (
            <Cell>
              <span className={styles.note}>
                <strong>{copy.noteLabel}</strong> {notes.join(" ")}
              </span>
            </Cell>
          )}
          {project.extraLinks?.map((link) => (
            <Cell key={link.href} title={link.label} href={link.href} chevron />
          ))}
        </GroupedList>
      )}

      {slides.length > 0 && (
        <Section title={copy.sections.screenshots}>
          <Gallery slides={slides} label={`${project.name} ${copy.sections.screenshots.toLowerCase()}`} />
        </Section>
      )}

      {caseStudy && (
        <GroupedList header={copy.sections.overview}>
          <Cell>
            <span className={styles.prose}>
              <RichText text={caseStudy.overview} />
            </span>
          </Cell>
        </GroupedList>
      )}

      <Rows header={copy.sections.built} items={caseStudy?.built ?? []} />
      <Rows header={copy.sections.howItWorks} items={project.howItWorks ?? []} numbered />

      <Section title={copy.sections.tech}>
        <ul className={styles.pills}>
          {project.tech.map((t) => (
            <li key={t}>
              <TermPill name={t} />
            </li>
          ))}
        </ul>
      </Section>

      {views.length > 0 && (
        <Section title={copy.sections.architecture}>
          {views.map((view) => (
            <div key={view.id} className={styles.view}>
              {views.length > 1 && <h3 className={styles.viewTitle}>{view.tabLabel}</h3>}
              <Diagram view={view} />
              <p className={styles.caption}>
                <RichText text={view.caption} />
              </p>
              {view.note && <p className={styles.viewNote}>{view.note}</p>}
            </div>
          ))}
        </Section>
      )}

      {extra && (
        <Section title={extra.title}>
          <Gallery slides={extra.slides} label={extra.title} />
        </Section>
      )}

      <Rows header={copy.sections.decisions} items={caseStudy?.cloud?.decisions ?? []} />
      <Rows header={copy.sections.limitations} items={caseStudy?.limitations ?? []} />

      {credits && (
        <GroupedList header={copy.sections.credits}>
          <Cell>
            <span className={styles.prose}>
              {credits.text}{" "}
              {credits.people.map((person, i) => (
                <Fragment key={person.name}>
                  {joinSeparator(i, credits.people.length)}
                  {person.href ? <NewTabLink href={person.href}>{person.name}</NewTabLink> : person.name}
                </Fragment>
              ))}
              .
            </span>
          </Cell>
          {credits.detail && (
            <Cell>
              <span className={styles.prose}>
                {linkPeople(credits.detail, credits.people).map((segment, i) =>
                  "href" in segment ? (
                    <NewTabLink key={i} href={segment.href}>
                      {segment.name}
                    </NewTabLink>
                  ) : (
                    <Fragment key={i}>{segment.text}</Fragment>
                  ),
                )}
              </span>
            </Cell>
          )}
        </GroupedList>
      )}
    </Screen>
  )
}
