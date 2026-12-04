import { Fragment } from "react"
import type { Person } from "../../data/projects"
import { joinSeparator, linkPeople } from "../../features/projects/people"
import { ExternalLink } from "../../os/links/ExternalLink"

interface PeopleProps {
  people: Person[]
  linkClassName?: string
  /** ↗ after each linked name (page content, not the task pane). */
  arrow?: boolean
}

/** Names joined naturally; a name is a link only when it has an href. */
export function PeopleList({ people, linkClassName, arrow }: PeopleProps) {
  return (
    <>
      {people.map((person, i) => (
        <Fragment key={person.name}>
          {joinSeparator(i, people.length)}
          {person.href ? (
            <ExternalLink href={person.href} className={linkClassName} arrow={arrow}>
              {person.name}
            </ExternalLink>
          ) : (
            person.name
          )}
        </Fragment>
      ))}
    </>
  )
}

/** Links each person's name (full, or first name) at its first appearance in the text. */
export function TextWithPeopleLinked({ text, people, linkClassName, arrow }: PeopleProps & { text: string }) {
  return (
    <>
      {linkPeople(text, people).map((segment, i) =>
        "href" in segment ? (
          <ExternalLink key={i} href={segment.href} className={linkClassName} arrow={arrow}>
            {segment.name}
          </ExternalLink>
        ) : (
          <Fragment key={i}>{segment.text}</Fragment>
        ),
      )}
    </>
  )
}
