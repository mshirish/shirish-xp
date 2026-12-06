terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # Local state on purpose: this stack creates the bucket every other stack stores its state in.
  # terraform.tfstate stays on your machine (git-ignored); keep a copy somewhere safe.
}

provider "aws" {
  region  = var.aws_region
  profile = var.aws_profile != "" ? var.aws_profile : null

  default_tags {
    tags = {
      project    = "shirish-xp"
      env        = "bootstrap"
      managed-by = "terraform"
    }
  }
}
