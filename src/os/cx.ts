/** Joins class names, skipping empty ones: `cx(styles.item, active && styles.active, className)`. */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ")
}
