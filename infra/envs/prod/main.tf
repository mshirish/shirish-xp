# Production. Modules are added prompt by prompt (docs/process/infra-prompts.md):
#   static-site (B), github-oidc (C), contact-api (D).

data "aws_caller_identity" "current" {}

module "budgets" {
  source = "../../modules/budgets"

  alert_emails       = var.alert_emails
  actual_alert_usd   = 1
  forecast_alert_usd = 5
}

# The site bucket, the release KeyValueStore and function, and the prod and staging distributions.
module "static_site" {
  source = "../../modules/static-site"

  # Bucket names are global; the account id keeps this one unique.
  bucket_name = "shirish-xp-site-${data.aws_caller_identity.current.account_id}"
  stages      = ["prod", "staging"]
}
