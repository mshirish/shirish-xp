# Production. Modules are added prompt by prompt (docs/process/infra-prompts.md):
#   static-site (B), github-oidc (C), contact-api (D).

module "budgets" {
  source = "../../modules/budgets"

  alert_emails       = var.alert_emails
  actual_alert_usd   = 1
  forecast_alert_usd = 5
}
