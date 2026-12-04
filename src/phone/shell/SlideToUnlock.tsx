import { useRef, useState, type PointerEvent } from "react"
import { site } from "../../data/site"
import { cx } from "../ui/cx"
import { hintOpacity, knobOffset, maxTravel, reachedEnd } from "./slider"
import styles from "./SlideToUnlock.module.css"

/**
 * Drag the knob to the end of the track to unlock; let go early and it springs back.
 * The track is for pointers only (aria-hidden): keyboard and screen-reader users get a real
 * "Unlock" button, which appears above the track when focused.
 */
export function SlideToUnlock({ onUnlock }: { onUnlock: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const knobRef = useRef<HTMLSpanElement>(null)
  const drag = useRef<{ startX: number; max: number } | null>(null)
  const [offset, setOffset] = useState(0)
  const [max, setMax] = useState(0)
  const [dragging, setDragging] = useState(false)

  const onPointerDown = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0 || !trackRef.current || !knobRef.current) return
    const travel = maxTravel(trackRef.current.clientWidth, knobRef.current.offsetWidth)
    drag.current = { startX: e.clientX, max: travel }
    setMax(travel)
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: PointerEvent<HTMLSpanElement>) => {
    const d = drag.current
    if (d) setOffset(knobOffset(d.startX, e.clientX, d.max))
  }

  const release = (e: PointerEvent<HTMLSpanElement>) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    setDragging(false)
    if (reachedEnd(knobOffset(d.startX, e.clientX, d.max), d.max)) {
      setOffset(d.max)
      onUnlock()
    } else {
      setOffset(0)
    }
  }

  const cancel = () => {
    drag.current = null
    setDragging(false)
    setOffset(0)
  }

  return (
    <div className={styles.slider}>
      <button type="button" className={styles.unlockButton} onClick={onUnlock}>
        {site.phone.unlock}
      </button>
      <div ref={trackRef} className={styles.track} aria-hidden="true">
        <span className={styles.hint} style={{ opacity: hintOpacity(offset, max) }}>
          {site.phone.slideToUnlock}
        </span>
        <span
          ref={knobRef}
          className={cx(styles.knob, dragging && styles.dragging)}
          style={{ transform: `translateX(${offset}px)` }}
          data-testid="unlock-knob"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={cancel}
        >
          <svg width="30" height="18" viewBox="0 0 30 18">
            <path
              d="M2 9h23M17 2l8 7-8 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </div>
  )
}
