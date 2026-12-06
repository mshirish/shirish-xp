variable "state_bucket_name" {
  description = "Globally unique name for the Terraform state bucket, e.g. shirish-xp-tfstate-<account id>."
  type        = string

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$", var.state_bucket_name))
    error_message = "Use 3-63 lowercase letters, digits, dots or hyphens (an S3 bucket name)."
  }
}

variable "aws_region" {
  description = "Region for the state bucket. us-east-1, like the rest of the stack."
  type        = string
  default     = "us-east-1"
}

variable "aws_profile" {
  description = "AWS CLI profile (IAM Identity Center). Empty uses the default credential chain."
  type        = string
  default     = "shirish-xp"
}

variable "noncurrent_version_days" {
  description = "Days to keep old (noncurrent) state versions before they expire."
  type        = number
  default     = 30
}
