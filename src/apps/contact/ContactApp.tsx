import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { CopyIcon, CutIcon, NewMessageIcon, PasteIcon, SendMailIcon } from "../../assets/icons/ToolbarIcons"
import { links } from "../../data/links"
import { site } from "../../data/site"
import {
  MenuBar,
  StatusBar,
  Toolbar,
  ToolbarButton,
  ToolbarLink,
  ToolbarSeparator,
  type MenuDef,
} from "../../os/window/explorer/ExplorerChrome"
import { playSound } from "../../os/sound"
import { useWindowsStore } from "../../store/windows"
import type { AppProps } from "../registry"
import { contactApiUrl, contactFormAvailable, sendMessage } from "../../features/contact/send"
import {
  emptyFields,
  isBot,
  LIMITS,
  toPayload,
  validate,
  type ContactFields,
  type FieldErrors,
  type FieldName,
} from "../../features/contact/validate"
import styles from "./ContactApp.module.css"

const copy = site.contactPage
const linkedin = links.find((l) => l.id === "linkedin")

type Phase = "idle" | "sending" | "sent" | "error" | "invalid"

/**
 * Contact Me: an e-mail compose window. Validates on Send, posts JSON to the contact
 * API (or the dev mock), shows progress in the status bar and clears the form once sent.
 */
export default function ContactApp({ windowId }: AppProps) {
  const closeWindow = useWindowsStore((s) => s.close)
  const uid = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [fields, setFields] = useState<ContactFields>(emptyFields)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [phase, setPhase] = useState<Phase>("idle")
  const sending = phase === "sending"
  // A production build without the contact API can't send: say so and disable Send.
  const available = contactFormAvailable()

  // Abort an in-flight request if the window closes.
  const abortRef = useRef<AbortController | null>(null)
  useEffect(() => () => abortRef.current?.abort(), [])

  const fieldId = (name: string) => `${uid}-${name}`
  const focusField = (name: FieldName) =>
    formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(fieldId(name))}`)?.focus()

  const update = (name: keyof ContactFields, value: string) => {
    setFields((f) => ({ ...f, [name]: value }))
    if (name !== "website" && errors[name]) setErrors((e) => ({ ...e, [name]: undefined }))
    if (phase === "sent" || phase === "error" || phase === "invalid") setPhase("idle")
  }

  const send = async () => {
    if (sending || !available) return
    const found = validate(fields)
    setErrors(found)
    const first = (Object.keys(found) as FieldName[])[0]
    if (first) {
      setPhase("invalid")
      playSound("error")
      focusField(first)
      return
    }

    setPhase("sending")
    // A filled honeypot means a bot: pretend it worked and send nothing.
    if (!isBot(fields)) {
      const ctrl = new AbortController()
      abortRef.current = ctrl
      try {
        await sendMessage(toPayload(fields), { url: contactApiUrl, signal: ctrl.signal })
      } catch {
        if (ctrl.signal.aborted) return
        setPhase("error")
        playSound("error")
        return
      } finally {
        abortRef.current = null
      }
    }
    setFields(emptyFields)
    setPhase("sent")
  }

  const newMessage = () => {
    abortRef.current?.abort()
    setFields(emptyFields)
    setErrors({})
    setPhase("idle")
    focusField("from")
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send()
  }

  // Ctrl+Enter sends from anywhere in the form, as in mail clients.
  const onFormKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      void send()
    }
  }

  const menus: MenuDef[] = [
    {
      label: "File",
      entries: [
        { label: copy.toolbar.send, onSelect: () => void send(), disabled: sending || !available },
        { label: copy.toolbar.newMessage, onSelect: newMessage },
        { label: "Close", onSelect: () => closeWindow(windowId) },
      ],
    },
    { label: "Edit", entries: [], disabled: true },
    {
      label: "View",
      entries: linkedin
        ? [
            {
              label: `${copy.toolbar.linkedin} profile`,
              onSelect: () => window.open(linkedin.href, "_blank", "noopener"),
            },
          ]
        : [],
    },
    { label: "Tools", entries: [], disabled: true },
    { label: "Help", entries: [], disabled: true },
  ]

  const status = {
    idle: copy.status.idle,
    sending: copy.status.sending,
    sent: copy.status.sent,
    error: copy.status.error,
    invalid: copy.status.invalid,
  }[phase]

  const LinkedInIcon = linkedin?.icon
  const describedBy = (name: FieldName) => (errors[name] ? fieldId(`${name}-error`) : undefined)

  return (
    <div className={styles.app}>
      <MenuBar menus={menus} />
      <Toolbar label="Contact Me toolbar">
        <ToolbarButton
          icon={<SendMailIcon disabled={sending || !available} />}
          label={copy.toolbar.send}
          onClick={() => void send()}
          disabled={sending || !available}
        />
        <ToolbarButton icon={<NewMessageIcon />} label={copy.toolbar.newMessage} onClick={newMessage} />
        <ToolbarSeparator />
        <ToolbarButton icon={<CutIcon disabled />} label={copy.toolbar.cut} iconOnly disabled />
        <ToolbarButton icon={<CopyIcon disabled />} label={copy.toolbar.copy} iconOnly disabled />
        <ToolbarButton icon={<PasteIcon disabled />} label={copy.toolbar.paste} iconOnly disabled />
        {linkedin && LinkedInIcon && (
          <>
            <ToolbarSeparator />
            <ToolbarLink
              icon={<LinkedInIcon size={24} color={linkedin.color} aria-hidden="true" />}
              label={copy.toolbar.linkedin}
              href={linkedin.href}
              newTab
            />
          </>
        )}
      </Toolbar>

      {!available && (
        <p className={styles.unavailable} role="note">
          {copy.unavailable} <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      )}

      <form
        ref={formRef}
        className={styles.form}
        noValidate
        aria-busy={sending}
        aria-label="New message"
        onSubmit={onSubmit}
        onKeyDown={onFormKey}
      >
        <div className={styles.headers}>
          <label className={styles.label} htmlFor={fieldId("to")}>
            {copy.labels.to}
          </label>
          <input id={fieldId("to")} className={`${styles.field} ${styles.to}`} value={copy.to} readOnly />

          <label className={styles.label} htmlFor={fieldId("from")}>
            {copy.labels.from}
          </label>
          <div className={styles.cell}>
            <input
              id={fieldId("from")}
              className={styles.field}
              type="email"
              name="email"
              autoComplete="email"
              placeholder={copy.placeholders.from}
              maxLength={LIMITS.email}
              value={fields.from}
              onChange={(e) => update("from", e.target.value)}
              aria-invalid={!!errors.from}
              aria-describedby={describedBy("from")}
              disabled={sending}
            />
            <FieldError id={fieldId("from-error")} message={errors.from} />
          </div>

          <label className={styles.label} htmlFor={fieldId("subject")}>
            {copy.labels.subject}
          </label>
          <div className={styles.cell}>
            <input
              id={fieldId("subject")}
              className={styles.field}
              name="subject"
              autoComplete="off"
              placeholder={copy.placeholders.subject}
              maxLength={LIMITS.subject}
              value={fields.subject}
              onChange={(e) => update("subject", e.target.value)}
              aria-invalid={!!errors.subject}
              aria-describedby={describedBy("subject")}
              disabled={sending}
            />
            <FieldError id={fieldId("subject-error")} message={errors.subject} />
          </div>
        </div>

        {/* Honeypot: off-screen, out of the tab order. People never see it. */}
        <div className="visually-hidden" aria-hidden="true">
          <label htmlFor={fieldId("website")}>{copy.honeypotLabel}</label>
          <input
            id={fieldId("website")}
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={fields.website}
            onChange={(e) => update("website", e.target.value)}
          />
        </div>

        <div className={styles.body}>
          <label htmlFor={fieldId("message")} className="visually-hidden">
            {copy.labels.message}
          </label>
          <textarea
            id={fieldId("message")}
            className={styles.message}
            name="message"
            placeholder={copy.placeholders.message}
            maxLength={LIMITS.message}
            value={fields.message}
            onChange={(e) => update("message", e.target.value)}
            aria-invalid={!!errors.message}
            aria-describedby={describedBy("message")}
            disabled={sending}
          />
          <FieldError id={fieldId("message-error")} message={errors.message} />
        </div>
      </form>

      <StatusBar aside={`${fields.message.length} / ${LIMITS.message}`}>{status}</StatusBar>
    </div>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <span id={id} className={styles.error}>
      {message}
    </span>
  )
}
