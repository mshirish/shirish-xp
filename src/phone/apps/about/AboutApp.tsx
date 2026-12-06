import { useState } from "react"
import { phoneAppsById } from "../../../apps/appData"
import { certifications } from "../../../data/certifications"
import { education } from "../../../data/education"
import { experience } from "../../../data/experience"
import type { GlossaryTerm } from "../../../data/glossary"
import { links } from "../../../data/links"
import { site } from "../../../data/site"
import { skillGroups } from "../../../data/skills"
import { findTerm } from "../../../features/glossary/match"
import { RichText } from "../../content/RichText"
import { TermPopover } from "../../content/Term"
import { AboutIcon, SettingsTile } from "../../icons/about/SettingsTile"
import { NavStack } from "../../nav/NavStack"
import { Screen } from "../../nav/Screen"
import { usePhoneStore } from "../../store/phone"
import { Avatar } from "../../ui/Avatar"
import { GlossyButton, GlossyLink } from "../../ui/GlossyButton"
import { Cell, GroupedList } from "../../ui/GroupedList"
import type { PhoneAppProps } from "../index"
import styles from "./AboutApp.module.css"
import { initialsOf, monogramColours } from "./monogram"

const copy = site.about
const linkedin = links.find((l) => l.id === "linkedin")

/** Data still marked "[CONFIRM]"-style (e.g. "[PASTE URL]") isn't shown as a link or a date. */
const isFilledIn = (value: string | undefined): value is string => !!value && !value.startsWith("[")
const isWebLink = (value: string) => /^https:\/\//.test(value)

/** Each company and school gets its own monogram colour, in the order they appear. */
const placeColours = monogramColours([...experience.map((job) => job.company), ...education.map((ed) => ed.school)])

/** Skills sit on a white tile, so each brand icon keeps its own colour. */
const WHITE_TILE = { from: "#FFFFFF", to: "#E4E4E4" }

/** About Me on the phone (docs/phone.md → Apps): a contact card, then settings-style sections. */
export default function AboutApp({ app }: PhoneAppProps) {
  return <NavStack app={app} renderScreen={() => <AboutScreen />} />
}

function Monogram({ place }: { place: string }) {
  return <SettingsTile colours={placeColours.get(place) ?? WHITE_TILE}>{initialsOf(place)}</SettingsTile>
}

/** Avatar, name and role, with buttons to Mail, the LinkedIn profile and the Résumé. */
function ContactCard() {
  const openRoute = usePhoneStore((s) => s.openRoute)
  return (
    <section className={styles.card} aria-label={site.name}>
      <div className={styles.cardTop}>
        <Avatar size={64} />
        <div>
          <p className={styles.name}>{site.name}</p>
          <p className={styles.role}>{site.role}</p>
        </div>
      </div>
      <div className={styles.actions}>
        <GlossyButton onClick={() => openRoute({ app: "contact" })}>{phoneAppsById.contact.label}</GlossyButton>
        {linkedin && <GlossyLink href={linkedin.href}>{linkedin.label}</GlossyLink>}
        <GlossyButton onClick={() => openRoute({ app: "resume" })}>{phoneAppsById.resume.label}</GlossyButton>
      </div>
    </section>
  )
}

function AboutScreen() {
  // One popover at a time, for whichever skill row was tapped.
  const [open, setOpen] = useState<{ term: GlossaryTerm; anchor: HTMLElement } | null>(null)

  return (
    <Screen title={phoneAppsById.about.label}>
      <ContactCard />

      {/* Each paragraph is its own section: a glossy icon and a title, then the text in a box. */}
      {copy.paragraphs.map((p) => (
        <GroupedList
          key={p.icon}
          header={
            <span className={styles.sectionTitle}>
              <AboutIcon id={p.icon} />
              {p.title}
            </span>
          }
        >
          <li className={styles.box}>
            <RichText text={p.text} />
          </li>
        </GroupedList>
      ))}

      <GroupedList header={copy.sections.experience}>
        {experience.flatMap((job) =>
          job.roles.map((role) => (
            <Cell
              key={`${job.company}-${role.title}`}
              leading={<Monogram place={job.company} />}
              title={role.title}
              subtitle={`${job.company}, ${job.location}`}
              detail={`${role.start} – ${role.end}`}
            />
          )),
        )}
      </GroupedList>

      <GroupedList header={copy.sections.education}>
        {education.map((ed) => (
          <Cell
            key={ed.degree}
            leading={<Monogram place={ed.school} />}
            title={ed.degree}
            subtitle={ed.school}
            detail={ed.date}
          />
        ))}
      </GroupedList>

      <GroupedList header={copy.panes.certifications}>
        {certifications.map((cert) => {
          const props = {
            title: cert.name,
            subtitle: isFilledIn(cert.date) ? `${cert.issuer} · ${cert.date}` : cert.issuer,
            // The badge at 29px; without a badge image, the gold trophy tile.
            leading: cert.badge ? (
              <img src={cert.badge} alt="" width={29} height={29} className={styles.badge} />
            ) : (
              <AboutIcon id="trophy" />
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
            const leading = (
              <SettingsTile colours={WHITE_TILE}>
                <Icon size={19} color={skill.colorOnLight ?? skill.color} />
              </SettingsTile>
            )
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
