terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
  # A named profile on your machine; empty (CI, OIDC) uses the default credential chain.
  profile = var.aws_profile != "" ? var.aws_profile : null

  default_tags {
    tags = {
      project    = "shirish-xp"
      env        = "prod"
      managed-by = "terraform"
    }
  }
}
