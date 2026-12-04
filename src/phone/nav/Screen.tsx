import type { ReactNode } from "react"
import { usePhoneStore } from "../store/phone"
import { cx } from "../ui/cx"
import { BackButton, NavBar, NavButton } from "../ui/NavBar"
import { useNav } from "./navContext"
import styles from "./Screen.module.css"

interface ScreenProps {
  /** Usually a string; Mail adds a spinner while sending. */
  title: ReactNode
  /** The previous screen's title, shown on the back button. Ignored on an app's root screen. */
  back?: string
  /** Nav bar button(s) on the right (Filter, Send). */
  right?: ReactNode
  /** Something fixed under the nav bar that doesn't scroll (a search bar). */
  toolbar?: ReactNode
  surface?: "pinstripe" | "white" | "black"
  /** The nav bar's look: blue-grey, or translucent black (photos). */
  tone?: "blue" | "dark"
  children: ReactNode
}

/**
 * One app screen: nav bar, then a scrolling body. The root screen gets the Home button
 * (zooms back to the home screen); deeper screens get the arrow-shaped back button.
 */
export function Screen({ title, back, right, toolbar, surface = "pinstripe", tone = "blue", children }: ScreenProps) {
  const { isRoot } = useNav()
  const goHome = usePhoneStore((s) => s.goHome)
  const pop = usePhoneStore((s) => s.pop)

  const left = isRoot ? (
    <NavButton onClick={goHome}>Home</NavButton>
  ) : (
    <BackButton onClick={pop}>{back ?? "Back"}</BackButton>
  )

  return (
    <>
      <NavBar title={title} left={left} right={right} tone={tone} />
      {toolbar}
      <div className={cx(styles.body, surface !== "pinstripe" && styles[surface])}>{children}</div>
    </>
  )
}
