variable "aws_region" {
  description = "Region for everything. us-east-1: CloudFront certificates must live there and SES is available."
  type        = string
  default     = "us-east-1"
}

variable "aws_profile" {
  description = "AWS CLI profile (IAM Identity Center). Set to \"\" in CI, where OIDC provides credentials."
  type        = string
  default     = "shirish-xp"
}

variable "alert_emails" {
  description = "Who gets the budget alerts (and, later, the Lambda error alarm)."
  type        = list(string)
}

variable "state_bucket_name" {
  description = "The Terraform state bucket from bootstrap. Empty means the README's convention, shirish-xp-tfstate-<account id>."
  type        = string
  default     = ""
}
