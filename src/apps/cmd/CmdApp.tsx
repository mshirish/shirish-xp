import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import { site } from "../../data/site"
import { playSound } from "../../os/sound"
import { useOsStore } from "../../store/os"
import { useWindowsStore } from "../../store/windows"
import type { AppProps } from "../registry"
import { PROMPT, runCommand, type CmdContext } from "../../features/cmd/commands"
import {
  emptyHistory,
  pushHistory,
  stepHistory,
  tabComplete,
  type Completion,
  type History,
} from "../../features/cmd/lineEditor"
import styles from "./CmdApp.module.css"

const copy = site.cmd

/** Oldest lines are dropped past this, so a long session stays light. */
const MAX_LINES = 1000

interface Line {
  id: number
  text: string
}

let nextLineId = 0
const toLines = (texts: string[]): Line[] => texts.map((text) => ({ id: nextLineId++, text }))

/**
 * Command Prompt: a banner, a scrollback and one input line. Commands live in
 * `commands.ts`; history and Tab completion in `lineEditor.ts`.
 */
export default function CmdApp({ windowId }: AppProps) {
  const active = useWindowsStore((s) => s.activeId === windowId)
  const [lines, setLines] = useState<Line[]>(() => toLines([...copy.banner, ""]))
  const [input, setInput] = useState("")
  const history = useRef<History>(emptyHistory)
  const completion = useRef<Completion | null>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Typing goes to the input whenever this window becomes active, unless the visitor
  // tabbed onto something else inside it (the title bar's Close button, say) or has already
  // moved on to a menu or another window (this app loads lazily, so this can run late,
  // after the Start menu has opened). A taskbar button doesn't count: clicking it is
  // how the window got activated.
  useEffect(() => {
    const input = inputRef.current
    const win = input?.closest("[role=dialog]")
    const focused = document.activeElement
    const focusIsOnAControl = win && focused !== win && win.contains(focused)
    const otherSurface = focused?.closest("[role=menu], [role=dialog]")
    const focusIsElsewhere = otherSurface && otherSurface !== win
    if (active && !focusIsOnAControl && !focusIsElsewhere) input?.focus({ preventScroll: true })
  }, [active])

  // Keep the prompt in view as output grows.
  useLayoutEffect(() => {
    const screen = screenRef.current
    if (screen) screen.scrollTop = screen.scrollHeight
  }, [lines])

  const submit = () => {
    const { open, close } = useWindowsStore.getState()
    const ctx: CmdContext = {
      open: (appId, args) => open(appId, args),
      exit: () => close(windowId),
      wallpaperId: () => useOsStore.getState().wallpaperId,
      setWallpaper: (id) => useOsStore.getState().setWallpaper(id),
    }
    const result = runCommand(input, ctx)
    if (result.error) playSound("error")
    history.current = pushHistory(history.current, input)
    completion.current = null
    setInput("")
    setLines((prev) => {
      const echoed = result.clear ? [] : [...prev, ...toLines([PROMPT + input])]
      const output = result.lines.length ? toLines([...result.lines, ""]) : []
      return [...echoed, ...output].slice(-MAX_LINES)
    })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "Enter":
        event.preventDefault()
        submit()
        return
      case "ArrowUp":
      case "ArrowDown": {
        event.preventDefault()
        const step = stepHistory(history.current, input, event.key === "ArrowUp" ? -1 : 1)
        if (step) {
          history.current = step.history
          completion.current = null
          setInput(step.value)
        }
        return
      }
      case "Tab": {
        // On an empty line Tab moves focus as usual, so keyboard users can leave the window.
        if (!input.trim() && !completion.current) return
        event.preventDefault()
        const result = tabComplete(input, completion.current, event.shiftKey ? -1 : 1)
        completion.current = result.completion
        setInput(result.value)
        return
      }
      case "Escape":
        // Clears the line, as in cmd.
        if (input) {
          event.preventDefault()
          completion.current = null
          setInput("")
        }
        return
    }
  }

  // Click anywhere focuses the input, unless the user is selecting text to copy.
  const onMouseUp = () => {
    if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className={styles.app} onMouseUp={onMouseUp}>
      <div className={styles.screen} ref={screenRef}>
        <div role="log" aria-label={copy.outputLabel} className={styles.output}>
          {lines.map((line) => (
            <div key={line.id} className={styles.line}>
              {line.text || " "}
            </div>
          ))}
        </div>
        <div className={styles.inputLine}>
          <span aria-hidden="true">{PROMPT}</span>
          <input
            ref={inputRef}
            className={styles.input}
            value={input}
            onChange={(e) => {
              completion.current = null
              setInput(e.target.value)
            }}
            onKeyDown={onKeyDown}
            aria-label={copy.inputLabel}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  )
}
