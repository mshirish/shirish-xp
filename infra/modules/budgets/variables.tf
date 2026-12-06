variable "name" {
  description = "Budget name, shown in the Billing console and the alert emails."
  type        = string
  default     = "shirish-xp-monthly"
}

variable "alert_emails" {
  description = "Addresses that receive the alerts (no confirmation needed for budget emails)."
  type        = list(string)

  validation {
    condition     = length(var.alert_emails) > 0 && alltrue([for e in var.alert_emails : can(regex("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", e))])
    error_message = "Give at least one valid email address."
  }
}

variable "actual_alert_usd" {
  description = "Alert when this month's actual spend passes this many US dollars."
  type        = number
  default     = 1
}

variable "forecast_alert_usd" {
  description = "Alert when this month's forecast passes this many US dollars. Also the budget's limit."
  type        = number
  default     = 5
}
