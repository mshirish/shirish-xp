output "release_role_arn" {
  description = "GitHub variable RELEASE_ROLE_ARN (environments staging and production)."
  value       = aws_iam_role.github["release"].arn
}

output "plan_role_arn" {
  description = "GitHub variable PLAN_ROLE_ARN."
  value       = aws_iam_role.github["plan"].arn
}

output "apply_role_arn" {
  description = "GitHub variable APPLY_ROLE_ARN (environment infrastructure)."
  value       = aws_iam_role.github["apply"].arn
}

output "boundary_arn" {
  description = "Permission boundary every project role must carry (the contact Lambda's role too)."
  value       = aws_iam_policy.boundary.arn
}
