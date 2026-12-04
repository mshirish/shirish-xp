import { site } from "../../data/site"
import styles from "./ProjectPage.module.css"

/** "Draft" label beside a project name whose copy isn't verified yet. */
export function DraftTag() {
  return <span className={styles.draft}>{site.projectsPage.draft}</span>
}
