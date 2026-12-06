# A monthly cost budget that emails when actual spend passes $1 or the month's forecast passes $5.
# Budgets themselves are free (the first two per account).

resource "aws_budgets_budget" "monthly" {
  name         = var.name
  budget_type  = "COST"
  limit_amount = format("%.2f", var.forecast_alert_usd)
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  notification {
    comparison_operator        = "GREATER_THAN"
    notification_type          = "ACTUAL"
    threshold                  = var.actual_alert_usd
    threshold_type             = "ABSOLUTE_VALUE"
    subscriber_email_addresses = var.alert_emails
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    notification_type          = "FORECASTED"
    threshold                  = var.forecast_alert_usd
    threshold_type             = "ABSOLUTE_VALUE"
    subscriber_email_addresses = var.alert_emails
  }
}
