import { useEffect, useReducer, type CSSProperties } from "react"
import { phoneAppsById } from "../../../apps/appData"
import { site } from "../../../data/site"
import {
  clearLabel,
  initialState,
  keyFromKeyboard,
  pendingOperator,
  press,
  type Key,
} from "../../../features/calculator/engine"
import { NavStack } from "../../nav/NavStack"
import { Screen } from "../../nav/Screen"
import { cx } from "../../ui/cx"
import type { PhoneAppProps } from "../index"
import styles from "./CalculatorApp.module.css"

const names: Partial<Record<string, string>> = site.phone.calculator.keys

type Kind = "digit" | "function" | "operator"
const ROWS: { key: Key | "clear"; kind: Kind; wide?: boolean }[][] = [
  [
    { key: "clear", kind: "function" },
    { key: "±", kind: "function" },
    { key: "%", kind: "function" },
    { key: "÷", kind: "operator" },
  ],
  [
    { key: "7", kind: "digit" },
    { key: "8", kind: "digit" },
    { key: "9", kind: "digit" },
    { key: "×", kind: "operator" },
  ],
  [
    { key: "4", kind: "digit" },
    { key: "5", kind: "digit" },
    { key: "6", kind: "digit" },
    { key: "−", kind: "operator" },
  ],
  [
    { key: "1", kind: "digit" },
    { key: "2", kind: "digit" },
    { key: "3", kind: "digit" },
    { key: "+", kind: "operator" },
  ],
  [
    { key: "0", kind: "digit", wide: true },
    { key: ".", kind: "digit" },
    { key: "=", kind: "operator" },
  ],
]

/** Calculator on the phone: a classic pocket calculator. The logic is features/calculator. */
export default function CalculatorApp({ app }: PhoneAppProps) {
  return <NavStack app={app} renderScreen={() => <Calculator />} />
}

function Calculator() {
  const [state, dispatch] = useReducer(press, initialState)
  const clear = clearLabel(state)

  // Typing works anywhere on the screen. preventDefault stops Enter from also pressing a focused key.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const key = keyFromKeyboard(e.key)
      if (!key) return
      e.preventDefault()
      dispatch(key)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  // Long numbers shrink to fit, like the real thing.
  const length = state.display.length
  const size = length <= 8 ? 64 : Math.max(28, Math.floor((64 * 8) / length))

  return (
    <Screen title={phoneAppsById.calculator.label} surface="black">
      <div className={styles.calculator}>
        <output className={styles.display} style={{ "--ph-calc-size": `${size}px` } as CSSProperties}>
          {state.display}
        </output>
        <div className={styles.keys}>
          {ROWS.flat().map(({ key, kind, wide }) => {
            const k: Key = key === "clear" ? clear : key
            const active = kind === "operator" && k !== "=" && pendingOperator(state) === k && !state.entering
            return (
              <button
                key={key}
                type="button"
                className={cx(styles.key, styles[kind], wide && styles.wide, active && styles.active)}
                aria-label={names[k]}
                aria-pressed={kind === "operator" && k !== "=" ? active : undefined}
                onClick={() => dispatch(k)}
              >
                {k}
              </button>
            )
          })}
        </div>
      </div>
    </Screen>
  )
}
