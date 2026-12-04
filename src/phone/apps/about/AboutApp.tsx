import { useState } from "react"
import { phoneAppsById } from "../../../apps/appData"
import { certifications } from "../../../data/certifications"
import { education } from "../../../data/education"
import { experience } from "../../../data/experience"
import type { GlossaryTerm } from "../../../data/glossary"
import { site } from "../../../data/site"
import { skillGroups } from "../../../data/skills"
import { findTerm } from "../../../features/glossary/match"
import { RichText } from "../../content/RichText"
import { TermPopover } from "../../content/Term"
import { NavStack } from "../../nav/NavStack"
import { Screen } from "../../nav/Screen"
import { Avatar } from "../../ui/Avatar"
import { Cell, GroupedList } from "../../ui/GroupedList"
import type { PhoneAppProps } from "../index"
import styles from "./AboutApp.module.css"

const copy = site.about

/** Data still marked "[CONFIRM]"-style (e.g. "[PASTE URL]") isn't shown as a link or a date. */
const isFilledIn = (value: string | undefined): value is string => !!value && !value.startsWith("[")
const isWebLink = (value: string) => /^https:\/\//.test(value)

/** About Me on the phone (docs/phone.md → Apps): one screen of grouped boxes. */
export default function AboutApp({ app }: PhoneAppProps) {
  return <NavStack app={app} renderScreen={() => <AboutScreen />} />
}

function AboutScreen() {
  // One popover at a time, for whichever skill row was tapped.
  const [open, setOpen] = useState<{ term: GlossaryTerm; anchor: HTMLElement } | null>(null)

  return (
    <Screen title={phoneAppsById.about.label}>
      <GroupedList>
        <Cell title={site.name} subtitle={site.role} leading={<Avatar size={56} />} />
      </GroupedList>

      <GroupedList>
        {copy.paragraphs.map((p) => (
          <Cell key={p.illustration}>
            <span className={styles.paragraph}>
              <RichText text={p.text} />
            </span>
          </Cell>
        ))}
      </GroupedList>

      <GroupedList header={copy.sections.experience}>
        {experience.flatMap((job) =>
          job.roles.map((role) => (
            <Cell key={`${job.company}-${role.title}`} title={role.title} subtitle={`${job.company}, ${job.location}`}>
              <span className={styles.dates}>
                {role.start} – {role.end}
              </span>
            </Cell>
          )),
        )}
      </GroupedList>

      <GroupedList header={copy.sections.education}>
        {education.map((ed) => (
          <Cell key={ed.degree} title={ed.degree} subtitle={ed.school}>
            <span className={styles.dates}>{ed.date}</span>
          </Cell>
        ))}
      </GroupedList>

      <GroupedList header={copy.panes.certifications}>
        {certifications.map((cert) => {
          const props = {
            title: cert.name,
            subtitle: isFilledIn(cert.date) ? `${cert.issuer} · ${cert.date}` : cert.issuer,
            leading: cert.badge ? (
              <img src={cert.badge} alt="" width={40} height={40} className={styles.badge} />
            ) : (
              <BadgeGlyph />
            ),
          }
          return isWebLink(cert.credentialUrl) ? (
            <Cell key={cert.name} {...props} href={cert.credentialUrl} chevron />
          ) : (
            <Cell key={cert.name} {...props} />
          )
        })}
      </GroupedList>

      {skillGroups.map((group) => (
        <GroupedList key={group.label} header={group.label}>
          {group.items.map((skill) => {
            const Icon = skill.icon
            const term = findTerm(skill.name)
            const leading = <Icon size={22} color={skill.colorOnLight ?? skill.color} />
            if (!term) return <Cell key={skill.name} title={skill.name} leading={leading} />
            return (
              <Cell
                key={skill.name}
                title={skill.name}
                leading={leading}
                expanded={open?.term.id === term.id}
                onPress={(e) => {
                  const anchor = e.currentTarget
                  setOpen((cur) => (cur?.term.id === term.id ? null : { term, anchor }))
                }}
              />
            )
          })}
        </GroupedList>
      ))}

      <p className={styles.simple}>
        <a href="?view=plain">{site.phone.simpleView}</a>
      </p>

      {open && <TermPopover term={open.term} anchor={open.anchor} onClose={() => setOpen(null)} />}
    </Screen>
  )
}

/** A rosette for certificates without a badge image. */
function BadgeGlyph() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40">
      <path d="M13 24 9 37l6-3 4 5 3-12M27 24l4 13-6-3-4 5-3-12" fill="#4c7fd6" />
      <circle cx="20" cy="17" r="13" fill="#f2c230" stroke="#c99a12" strokeWidth="1.5" />
      <circle cx="20" cy="17" r="8" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.8" />
    </svg>
  )
}
