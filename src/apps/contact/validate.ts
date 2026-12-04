import { site } from "../../data/site"

/** Limits the contact API (services/contact, planned) enforces too; keep the two in sync. */
export const LIMITS = { subject: 150, message: 5000, email: 254 } as const

export interface ContactFields {
  /** Visitor's email address */
  from: string
  subject: string
  message: string
  /** Honeypot. Hidden from people; bots fill it. */
  website: string
}

export type FieldName = "from" | "subject" | "message"
export type FieldErrors = Partial<Record<FieldName, string>>

export const emptyFields: ContactFields = { from: "", subject: "", message: "", website: "" }

// Pragmatic: one @, no spaces, a dot in the domain, no leading/trailing dot in the domain.
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/

export function isEmail(value: string): boolean {
  return value.length <= LIMITS.email && EMAIL.test(value)
}

const fill = (template: string, max: number) => template.replace("{max}", String(max))

/** Returns one error per invalid field, in form order. An empty object means valid. */
export function validate(fields: ContactFields): FieldErrors {
  const e = site.contactPage.errors
  const errors: FieldErrors = {}
  const from = fields.from.trim()
  const subject = fields.subject.trim()
  const message = fields.message.trim()

  if (!from) errors.from = e.fromRequired
  else if (!isEmail(from)) errors.from = e.fromInvalid

  if (!subject) errors.subject = e.subjectRequired
  else if (subject.length > LIMITS.subject) errors.subject = fill(e.subjectTooLong, LIMITS.subject)

  if (!message) errors.message = e.messageRequired
  else if (message.length > LIMITS.message) errors.message = fill(e.messageTooLong, LIMITS.message)

  return errors
}

/** True when the honeypot was filled: treat as a bot. */
export function isBot(fields: ContactFields): boolean {
  return fields.website.trim() !== ""
}

/** The JSON body POSTed to the contact API. */
export interface ContactPayload {
  email: string
  subject: string
  message: string
  website: string
}

export function toPayload(fields: ContactFields): ContactPayload {
  return {
    email: fields.from.trim(),
    subject: fields.subject.trim(),
    message: fields.message.trim(),
    website: fields.website,
  }
}
