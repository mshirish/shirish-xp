import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type Ref } from "react"
import { links } from "../../../data/links"
import { site } from "../../../data/site"
import { contactApiUrl, contactFormAvailable, sendMessage } from "../../../features/contact/send"
import {
  emptyFields,
  isBot,
  LIMITS,
  toPayload,
  validate,
  type ContactFields,
  type FieldName,
} from "../../../features/contact/validate"
import { NavStack } from "../../nav/NavStack"
import { Screen } from "../../nav/Screen"
import { AlertView } from "../../ui/AlertView"
import { cx } from "../../ui/cx"
import { NavButton } from "../../ui/NavBar"
import { NewTabLink } from "../../ui/NewTabLink"
import { Spinner } from "../../ui/Spinner"
import type { PhoneAppProps } from "../index"
import styles from "./MailApp.module.css"

const copy = site.phone.mail
const form = site.contactPage
const linkedin = links.find((l) => l.id === "linkedin")

/** Mail on the phone: one compose screen to Shirish (docs/phone.md → Apps → Mail). */
export default function MailApp({ app }: PhoneAppProps) {
  return <NavStack app={app} renderScreen={() => <Compose />} />
}

type Result = "sent" | "failed" | null

function Compose() {
  const [fields, setFields] = useState<ContactFields>(emptyFields)
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({})
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<Result>(null)
  const fromRef = useRef<HTMLInputElement>(null)
  const inFlight = useRef<AbortController | null>(null)
  const ids = { from: useId(), subject: useId(), message: useId(), website: useId() }

  // Leaving the app mid-send cancels the request.
  useEffect(() => () => inFlight.current?.abort(), [])

  // A production build without the contact API can't send: say so and keep Send disabled.
  const available = contactFormAvailable()
  const errors = validate(fields)
  const valid = available && Object.keys(errors).length === 0
  const shownError = (name: FieldName) => (touched[name] ? errors[name] : undefined)

  const update = (name: keyof ContactFields, value: string) => setFields((f) => ({ ...f, [name]: value }))
  const touch = (name: FieldName) => setTouched((t) => ({ ...t, [name]: true }))

  const send = async () => {
    if (!valid || sending) return
    setSending(true)
    const ctrl = new AbortController()
    inFlight.current = ctrl
    try {
      // A filled honeypot means a bot: pretend it worked and send nothing.
      if (!isBot(fields)) await sendMessage(toPayload(fields), { url: contactApiUrl, signal: ctrl.signal })
      setFields(emptyFields)
      setTouched({})
      setResult("sent")
    } catch {
      if (!ctrl.signal.aborted) setResult("failed")
    } finally {
      setSending(false)
    }
  }

  const closeAlert = () => setResult(null)

  // After "Message Sent" closes, start the next message in From. This runs after the dialog's
  // own close, which would otherwise put focus back on Send (disabled by then, as the form is empty).
  // After an error, the dialog returns focus to Send, which is what's wanted.
  const lastResult = useRef<Result>(null)
  useEffect(() => {
    if (lastResult.current === "sent" && result === null) fromRef.current?.focus()
    lastResult.current = result
  }, [result])

  return (
    <Screen
      title={
        sending ? (
          <span className={styles.sendingTitle}>
            <Spinner />
            {copy.sending}
          </span>
        ) : (
          copy.title
        )
      }
      right={
        <NavButton variant="blue" disabled={!valid || sending} onClick={send}>
          {copy.send}
        </NavButton>
      }
      surface="white"
    >
      <div className={styles.page}>
        <p className="visually-hidden" role="status">
          {sending ? copy.sending : ""}
        </p>

        {!available && (
          <p className={styles.unavailable} role="note">
            {form.unavailable} <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
        )}

        <form
          className={styles.form}
          noValidate
          aria-label={copy.title}
          onSubmit={(e) => {
            e.preventDefault()
            void send()
          }}
        >
          <div className={styles.row}>
            <span className={styles.label}>{form.labels.to}</span>
            <span className={styles.bubble}>{site.name}</span>
          </div>

          <Field
            id={ids.from}
            label={form.labels.from}
            error={shownError("from")}
            inputRef={fromRef}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={LIMITS.email}
            placeholder={form.placeholders.from}
            value={fields.from}
            onChange={(e) => update("from", e.target.value)}
            onBlur={() => touch("from")}
          />
          <Field
            id={ids.subject}
            label={form.labels.subject}
            error={shownError("subject")}
            maxLength={LIMITS.subject}
            placeholder={form.placeholders.subject}
            value={fields.subject}
            onChange={(e) => update("subject", e.target.value)}
            onBlur={() => touch("subject")}
          />

          <label htmlFor={ids.message} className="visually-hidden">
            {form.labels.message}
          </label>
          <textarea
            id={ids.message}
            className={styles.message}
            placeholder={form.placeholders.message}
            maxLength={LIMITS.message}
            value={fields.message}
            aria-invalid={shownError("message") ? true : undefined}
            aria-describedby={shownError("message") ? `${ids.message}-error` : undefined}
            onChange={(e) => update("message", e.target.value)}
            onBlur={() => touch("message")}
          />
          {shownError("message") && (
            <p id={`${ids.message}-error`} className={styles.error}>
              {shownError("message")}
            </p>
          )}
          {/* Shown like a mail signature, but not part of the message: it's never sent. */}
          <p className={styles.signature}>{copy.signature}</p>

          {/* Honeypot: off-screen, out of the tab order and hidden from assistive tech. */}
          <div className={styles.pot} aria-hidden="true">
            <label htmlFor={ids.website}>{form.honeypotLabel}</label>
            <input
              id={ids.website}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={fields.website}
              onChange={(e) => update("website", e.target.value)}
            />
          </div>
        </form>

        {linkedin && (
          <p className={styles.linkedin}>
            <span>{copy.linkedin.prompt}</span>
            <NewTabLink href={linkedin.href}>{copy.linkedin.link}</NewTabLink>
          </p>
        )}
      </div>

      {result === "sent" && (
        <AlertView
          title={copy.sent.title}
          message={copy.sent.body}
          buttons={[{ label: copy.ok, onPress: closeAlert, primary: true }]}
          onClose={closeAlert}
        />
      )}
      {result === "failed" && (
        <AlertView
          title={copy.failed.title}
          message={form.status.error}
          buttons={[{ label: copy.ok, onPress: closeAlert, primary: true }]}
          onClose={closeAlert}
        />
      )}
    </Screen>
  )
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  inputRef?: Ref<HTMLInputElement>
}

/** One "Label: value" row of the header, with its error under it once the field was left. */
function Field({ id, label, error, inputRef, ...input }: FieldProps) {
  const errorId = `${id}-error`
  return (
    <div className={cx(styles.row, error && styles.invalid)}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...input}
      />
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
