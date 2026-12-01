import awsSolutionsArchitectAssociate from "../assets/certifications/aws-solutions-architect-associate.webp"

export interface Certification {
  name: string
  issuer: string
  credentialUrl: string
  /** Badge image (64×64). Without one, a generic certificate icon is drawn. */
  badge?: string
  /** When it was earned, e.g. "November 2026". */
  date?: string
}

export const certifications: Certification[] = [
  {
    name: "AWS Certified Solutions Architect – Associate",
    issuer: "Amazon Web Services",
    credentialUrl:
      "https://www.credly.com/badges/a2e5555c-2f4a-4548-aa6a-e70eecef1511",
    badge: awsSolutionsArchitectAssociate,
  },
  {
    name: "HashiCorp Certified: Terraform Associate",
    issuer: "HashiCorp",
    credentialUrl: "[PASTE URL]", // [CONFIRM] paste the Credly URL before deploying
    date: "[MONTH YEAR]", // [CONFIRM] e.g. "November 2026"
  },
]
