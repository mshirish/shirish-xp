import { phoneAppsById, type PhoneAppId } from "../../apps/appData"
import { format } from "../../data/format"
import { site } from "../../data/site"
import { findTermById } from "../../features/glossary/match"
import { findProject } from "../../features/projects/catalog"
import { NavStack } from "../nav/NavStack"
import { Screen } from "../nav/Screen"
import type { ScreenEntry } from "../store/phone"
import { Cell, GroupedList } from "../ui/GroupedList"
import type { PhoneAppProps } from "./index"

/** A detail screen's title: the project's name or the term, else the slug. */
function detailTitle(app: PhoneAppId, slug = ""): string {
  if (app === "projects") return findProject(slug)?.name ?? slug
  if (app === "glossary") return findTermById(slug)?.term ?? slug
  return slug
}

/**
 * Stand-in for every phone app until its real screens land: a root screen titled with the
 * app's name, and a titled detail screen for deep links (`#/projects/devpilot`).
 */
export default function PlaceholderApp({ app }: PhoneAppProps) {
  const label = phoneAppsById[app].label
  const body = (
    <GroupedList>
      <Cell>{format(site.phone.placeholder, { app: label })}</Cell>
    </GroupedList>
  )

  const renderScreen = (entry: ScreenEntry) =>
    entry.name === "root" ? (
      <Screen title={label}>{body}</Screen>
    ) : (
      <Screen title={detailTitle(app, entry.slug)} back={label}>
        {body}
      </Screen>
    )

  return <NavStack app={app} renderScreen={renderScreen} />
}
