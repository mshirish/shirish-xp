import { useEffect, useRef, useState, type AnimationEvent, type ReactNode } from "react"
import type { PhoneAppId } from "../../apps/appData"
import { useReducedMotion } from "../../hooks/useReducedMotion"
import { usePhoneStore, type ScreenEntry } from "../store/phone"
import { cx } from "../ui/cx"
import { NavContext } from "./navContext"
import styles from "./NavStack.module.css"

type Transition = { kind: "push"; outgoing: number } | { kind: "pop"; leaving: ScreenEntry } | null

interface NavStackProps {
  app: PhoneAppId
  /** Renders one screen of the stack (usually a <Screen>). */
  renderScreen: (entry: ScreenEntry, index: number) => ReactNode
}

const EMPTY: ScreenEntry[] = []

/**
 * An app's screens, from the phone store. Pushed screens slide in from the right, popped ones
 * slide back out (~300ms); under reduced motion it's an instant cut. Screens below the top stay
 * mounted (hidden and inert), so going back keeps their state and scroll position.
 * Focus moves to the top screen's title whenever it changes.
 */
export function NavStack({ app, renderScreen }: NavStackProps) {
  const stack = usePhoneStore((s) => s.stacks[app]) ?? EMPTY
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(stack)
  const [transition, setTransition] = useState<Transition>(null)
  const topRef = useRef<HTMLElement>(null)

  // Work out push or pop when the stack changes (React's "adjust state while rendering").
  if (shown !== stack) {
    const before = shown.at(-1)
    const after = stack.at(-1)
    if (reduced || !before || !after || before.key === after.key) setTransition(null)
    else if (stack.some((e) => e.key === before.key)) setTransition({ kind: "push", outgoing: before.key })
    else setTransition({ kind: "pop", leaving: before })
    setShown(stack)
  }

  const topKey = stack.at(-1)?.key
  useEffect(() => {
    topRef.current?.querySelector<HTMLElement>("[data-nav-title]")?.focus({ preventScroll: true })
  }, [topKey])

  const onTopAnimationEnd = (e: AnimationEvent) => {
    if (e.target === e.currentTarget) setTransition(null)
  }

  return (
    <div className={styles.stack}>
      {stack.map((entry, i) => {
        const isTop = i === stack.length - 1
        const outgoing = transition?.kind === "push" && transition.outgoing === entry.key
        const motion = isTop
          ? transition && (transition.kind === "push" ? styles.inFromRight : styles.inFromLeft)
          : outgoing && styles.outToLeft
        return (
          <section
            key={entry.key}
            ref={isTop ? topRef : undefined}
            className={cx(styles.screen, !isTop && !outgoing && styles.covered, motion)}
            inert={!isTop}
            onAnimationEnd={isTop ? onTopAnimationEnd : undefined}
          >
            <NavContext.Provider value={{ app, isRoot: i === 0 }}>{renderScreen(entry, i)}</NavContext.Provider>
          </section>
        )
      })}
      {transition?.kind === "pop" && (
        <section key={transition.leaving.key} className={cx(styles.screen, styles.outToRight)} inert aria-hidden>
          <NavContext.Provider value={{ app, isRoot: false }}>
            {renderScreen(transition.leaving, stack.length)}
          </NavContext.Provider>
        </section>
      )}
    </div>
  )
}
