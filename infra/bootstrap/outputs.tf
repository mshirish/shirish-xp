output "state_bucket" {
  description = "Pass to envs/prod: terraform init -backend-config=\"bucket=<this>\"."
  value       = aws_s3_bucket.state.id
}

output "state_bucket_arn" {
  description = "For IAM policies that read or write state (the CI roles, Prompt C)."
  value       = aws_s3_bucket.state.arn
}
