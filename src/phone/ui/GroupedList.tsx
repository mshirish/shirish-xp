import { useId, type MouseEvent, type ReactNode } from "react"
import { cx } from "./cx"
import styles from "./GroupedList.module.css"
import { NewTabLink } from "./NewTabLink"

/** The bold grey-blue heading over a group, on the pinstripes. */
export function SectionHeader({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 className={styles.header} id={id}>
      {children}
    </h2>
  )
}

interface GroupedListProps {
  header?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
}

/** A rounded white group of cells, with an optional header above and footer below. */
export function GroupedList({ header, footer, children, className }: GroupedListProps) {
  const headerId = useId()
  return (
    <section className={cx(styles.section, className)} aria-labelledby={header ? headerId : undefined}>
      {header && <SectionHeader id={headerId}>{header}</SectionHeader>}
      <ul className={styles.group}>{children}</ul>
      {footer && <p className={styles.footer}>{footer}</p>}
    </section>
  )
}

interface CellBase {
  title?: ReactNode
  subtitle?: ReactNode
  /** Right-aligned grey text (a value, a date). */
  detail?: ReactNode
  /** Leading picture: an icon, a badge, a mini banner. Decorative. */
  leading?: ReactNode
  /** Free content under the title, or instead of it (a paragraph box). */
  children?: ReactNode
  className?: string
}

interface ButtonCell {
  /** Gets the click, so a popover can anchor to the row (`event.currentTarget`). */
  onPress: (event: MouseEvent<HTMLButtonElement>) => void
  href?: never
  download?: never
  chevron?: boolean
  selected?: boolean
  /** For a row that opens a popover: whether it's open. */
  expanded?: boolean
}

interface LinkCell {
  href: string
  /** Downloads the file (same tab) instead of opening it in a new tab. */
  download?: boolean
  onPress?: never
  chevron?: boolean
  selected?: never
  expanded?: never
}

interface StaticCell {
  onPress?: never
  href?: never
  download?: never
  chevron?: never
  selected?: never
  expanded?: never
}

type CellProps = CellBase & (ButtonCell | LinkCell | StaticCell)

/**
 * One row of a GroupedList. With `onPress` it's a button; with `href` a link that opens a new
 * tab (or downloads, with `download`); otherwise static content. `chevron` shows the › that
 * means "opens a screen".
 */
export function Cell(props: CellProps) {
  const { title, subtitle, detail, leading, children, className, chevron } = props
  const body = (
    <>
      {leading && (
        <span className={styles.leading} aria-hidden="true">
          {leading}
        </span>
      )}
      <span className={styles.text}>
        {title && <span className={styles.title}>{title}</span>}
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
        {children}
      </span>
      {detail && <span className={styles.detail}>{detail}</span>}
      {chevron && <Chevron />}
    </>
  )

  if (props.onPress) {
    return (
      <li className={cx(styles.cell, className)}>
        <button
          type="button"
          className={cx(styles.row, styles.interactive)}
          onClick={props.onPress}
          aria-current={props.selected || undefined}
          aria-expanded={props.expanded}
        >
          {body}
        </button>
      </li>
    )
  }
  if (props.href && props.download) {
    return (
      <li className={cx(styles.cell, className)}>
        <a href={props.href} download className={cx(styles.row, styles.interactive)}>
          {body}
        </a>
      </li>
    )
  }
  if (props.href) {
    return (
      <li className={cx(styles.cell, className)}>
        <NewTabLink href={props.href} className={cx(styles.row, styles.interactive)}>
          {body}
        </NewTabLink>
      </li>
    )
  }
  return (
    <li className={cx(styles.cell, className)}>
      <div className={styles.row}>{body}</div>
    </li>
  )
}

function Chevron() {
  return (
    <svg className={styles.chevron} width="10" height="15" viewBox="0 0 10 15" aria-hidden="true">
      <path d="M2 1.5 8 7.5 2 13.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}
