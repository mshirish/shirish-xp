import { useEffect, useId, useRef } from "react"
import qrSvg from "virtual:site-qr"
import { format } from "../../data/format"
import { site } from "../../data/site"
import { siteUrl } from "../../features/crosspromo/siteUrl"
import styles from "./QrDialog.module.css"

/** True when the build has a site URL, so there's a QR code to show. */
export const hasQrCode = qrSvg !== ""

const qrSrc = `data:image/svg+xml,${encodeURIComponent(qrSvg)}`

/**
 * "Try it on your phone": a small modal XP dialog with the site's QR code (made at build time)
 * and its URL. A native <dialog>: focus stays inside, Esc and OK close it.
 */
export function QrDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const okRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const url = `${siteUrl}/`
  const copy = site.qrDialog

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    // showModal() focuses the first control (Close); a message box focuses its default button.
    okRef.current?.focus()
    const onCancel = (event: Event) => {
      event.preventDefault()
      onClose()
    }
    dialog.addEventListener("cancel", onCancel)
    return () => {
      dialog.removeEventListener("cancel", onCancel)
      if (dialog.open) dialog.close()
    }
  }, [onClose])

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby={titleId}>
      <div className={styles.titleBar}>
        <span id={titleId} className={styles.title}>
          {copy.title}
        </span>
        <button type="button" className={styles.close} aria-label="Close" title="Close" onClick={onClose}>
          <svg viewBox="0 0 21 21" aria-hidden="true">
            <path d="M6 6 L15 15 M15 6 L6 15" stroke="#fff" strokeWidth="2" strokeLinecap="square" />
          </svg>
        </button>
      </div>
      <div className={styles.body}>
        <img className={styles.qr} src={qrSrc} width={176} height={176} alt={format(copy.qrLabel, { url })} />
        <p className={styles.url}>{url}</p>
        <button type="button" className={styles.ok} onClick={onClose} ref={okRef}>
          {copy.ok}
        </button>
      </div>
    </dialog>
  )
}
