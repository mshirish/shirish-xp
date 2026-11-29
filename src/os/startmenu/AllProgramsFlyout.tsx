import { apps, type AppId } from "../../apps/registry"
import { links } from "../../data/links"
import styles from "./StartMenu.module.css"

interface AllProgramsFlyoutProps {
  onLaunch: (id: AppId) => void
  onLink: () => void
}

/** Every Start menu app (not helpers like Image Viewer), then GitHub, LinkedIn and Email. */
export function AllProgramsFlyout({ onLaunch, onLink }: AllProgramsFlyoutProps) {
  return (
    <div className={styles.flyout} role="menu" aria-label="All Programs" data-flyout>
      {apps.filter((app) => app.startMenu !== false).map((app) => {
        const Icon = app.icon
        return (
          <button
            key={app.id}
            type="button"
            role="menuitem"
            className={styles.flyoutItem}
            onClick={() => onLaunch(app.id)}
          >
            <Icon size={16} />
            {app.title}
          </button>
        )
      })}
      <div className={styles.separator} role="separator" />
      {links.map((link) => {
        const Icon = link.icon
        const external = !link.href.startsWith("mailto:")
        return (
          <a
            key={link.id}
            role="menuitem"
            className={styles.flyoutItem}
            href={link.href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            onClick={onLink}
          >
            <Icon size={16} color={link.color} aria-hidden="true" className={styles.brandIcon} />
            {link.label}
          </a>
        )
      })}
    </div>
  )
}
