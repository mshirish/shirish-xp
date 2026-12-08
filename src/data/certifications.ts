import awsSolutionsArchitectAssociate from "../assets/certifications/aws-solutions-architect-associate.webp?no-inline"
// ?no-inline: a badge under 4 KB would otherwise become a data: URL (the CSP keeps media off data:).
import terraformAssociate from "../assets/certifications/terraform-associate.webp?no-inline"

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
    credentialUrl: "https://www.credly.com/badges/a2e5555c-2f4a-4548-aa6a-e70eecef1511",
    badge: awsSolutionsArchitectAssociate,
  },
  {
    name: "HashiCorp Certified: Terraform Associate",
    issuer: "HashiCorp",
    credentialUrl: "https://www.credly.com/badges/e2c53a31-8ec3-449c-9812-aa5960d47e60/public_url",
    badge: terraformAssociate,
    date: "December 2026",
  },
]
