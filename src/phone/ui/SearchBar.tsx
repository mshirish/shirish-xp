import { useId } from "react"
import styles from "./SearchBar.module.css"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  /** Placeholder text, also the accessible name. */
  placeholder: string
}

/** The pill search field under a nav bar. */
export function SearchBar({ value, onChange, placeholder }: SearchBarProps) {
  const id = useId()
  return (
    <form className={styles.bar} role="search" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor={id} className="visually-hidden">
        {placeholder}
      </label>
      <span className={styles.field}>
        <svg className={styles.icon} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="6.5" cy="6.5" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M10.3 10.3 15 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <input
          id={id}
          className={styles.input}
          type="search"
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          onChange={(e) => onChange(e.target.value)}
        />
      </span>
    </form>
  )
}
