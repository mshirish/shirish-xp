import { useEffect, useLayoutEffect, useRef, type MouseEvent } from "react"

/**
 * Opens a native <dialog> as a modal while the component is mounted. showModal() keeps focus
 * inside, makes the rest of the page inert and moves focus to the first control; closing
 * returns focus to where it was. Esc (the dialog's `cancel` event) calls onClose instead of
 * closing on its own, so React stays in charge of whether the dialog is shown.
 */
export function useModalDialog(onClose: () => void, { closeOnBackdrop = true } = {}) {
  const ref = useRef<HTMLDialogElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    const onCancel = (event: Event) => {
      event.preventDefault()
      onCloseRef.current()
    }
    dialog.addEventListener("cancel", onCancel)
    return () => {
      dialog.removeEventListener("cancel", onCancel)
      if (dialog.open) dialog.close()
    }
  }, [])

  /** A click on the dialog element itself (not its content) is a click on the backdrop. */
  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (closeOnBackdrop && event.target === event.currentTarget) onCloseRef.current()
  }

  return { ref, onClick }
}
