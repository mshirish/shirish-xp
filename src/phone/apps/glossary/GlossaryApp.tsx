import { useState } from "react"
import { phoneAppsById } from "../../../apps/appData"
import { format } from "../../../data/format"
import { glossary, type GlossaryTerm } from "../../../data/glossary"
import { site } from "../../../data/site"
import { CATEGORY_COUNTS, CATEGORY_FILTERS, filterTerms, type CategoryFilter } from "../../../features/glossary/catalog"
import { findTermById } from "../../../features/glossary/match"
import { NavStack } from "../../nav/NavStack"
import { Screen } from "../../nav/Screen"
import { usePhoneStore, type ScreenEntry } from "../../store/phone"
import { ActionSheet } from "../../ui/ActionSheet"
import { GlossyButton, GlossyLink } from "../../ui/GlossyButton"
import { Cell, GroupedList } from "../../ui/GroupedList"
import { NavButton } from "../../ui/NavBar"
import { SearchBar } from "../../ui/SearchBar"
import type { PhoneAppProps } from "../index"
import styles from "./GlossaryApp.module.css"

const copy = site.glossaryPage
const label = phoneAppsById.glossary.label

/** Glossary on the phone: a searchable, filterable A–Z list, and a screen per term. */
export default function GlossaryApp({ app }: PhoneAppProps) {
  const renderScreen = (entry: ScreenEntry) =>
    entry.name === "root" ? <TermList /> : <TermDetail id={entry.slug ?? ""} />
  return <NavStack app={app} renderScreen={renderScreen} />
}

/** Terms grouped under their first letter (digits and symbols under "#"), in order. */
function byLetter(terms: readonly GlossaryTerm[]): [string, GlossaryTerm[]][] {
  const groups = new Map<string, GlossaryTerm[]>()
  for (const term of terms) {
    const first = term.term[0]?.toUpperCase() ?? "#"
    const letter = /[A-Z]/.test(first) ? first : "#"
    groups.set(letter, [...(groups.get(letter) ?? []), term])
  }
  return [...groups]
}

function TermList() {
  const push = usePhoneStore((s) => s.push)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<CategoryFilter>("all")
  const [filterOpen, setFilterOpen] = useState(false)
  const terms = filterTerms(glossary, category, query)
  const count = format(terms.length === 1 ? copy.status.one : copy.status.other, { count: terms.length })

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
      {category !== "all" && <p className={styles.filtered}>{copy.categories[category]}</p>}

      {terms.length === 0 ? (
        <div className={styles.empty}>
          <p>{copy.empty}</p>
          <GlossyButton
            onClick={() => {
              setQuery("")
              setCategory("all")
            }}
          >
            {copy.showAll}
          </GlossyButton>
        </div>
      ) : (
        byLetter(terms).map(([letter, group]) => (
          <GroupedList key={letter} header={letter}>
            {group.map((term) => (
              <Cell
                key={term.id}
                title={term.term}
                subtitle={term.short}
                chevron
                onPress={() => push("detail", term.id)}
              />
            ))}
          </GroupedList>
        ))
      )}
      <p className={styles.count} role="status">
        {count}
      </p>

      {filterOpen && (
        <ActionSheet
          title={copy.panes.categories}
          actions={CATEGORY_FILTERS.map((c) => ({
            label: `${copy.categories[c]} (${CATEGORY_COUNTS[c]})`,
            checked: c === category,
            onSelect: () => setCategory(c),
          }))}
          onClose={() => setFilterOpen(false)}
        />
      )}
    </Screen>
  )
}

function TermDetail({ id }: { id: string }) {
  const term = findTermById(id)
  if (!term) {
    return (
      <Screen title={label} back={label}>
        <GroupedList>
          <Cell>{site.phone.termNotFound}</Cell>
        </GroupedList>
      </Screen>
    )
  }
  return (
    <Screen title={term.term} back={label}>
      <GroupedList>
        <Cell title={term.term} subtitle={copy.categories[term.category]} />
        <Cell>
          <span className={styles.short}>{term.short}</span>
        </Cell>
        {term.aliases.length > 0 && (
          <Cell>
            <span className={styles.aliases}>
              {copy.aliases} {term.aliases.join(", ")}
            </span>
          </Cell>
        )}
      </GroupedList>
      <div className={styles.docs}>
        <GlossyLink variant="blue" href={term.docsUrl}>
          {copy.docsLink}
        </GlossyLink>
      </div>
    </Screen>
  )
}
