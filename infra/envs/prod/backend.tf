# State in the bootstrap bucket, locked with Terraform's native S3 lockfile (no DynamoDB table).
# The bucket isn't hardcoded (its name includes the account id); pass it at init:
#   terraform init -backend-config="bucket=<state_bucket output>" -backend-config="profile=shirish-xp"
# CI uses OIDC credentials instead of a profile (Prompt C).
terraform {
  backend "s3" {
    key          = "prod/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
