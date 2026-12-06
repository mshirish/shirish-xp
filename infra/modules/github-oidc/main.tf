# GitHub Actions signs in to AWS with OIDC: each workflow job gets a short-lived token from GitHub,
# and AWS trades it for temporary credentials of one role, if the token's subject matches what the
# role trusts. No access keys exist anywhere.

data "aws_caller_identity" "current" {}
data "aws_partition" "current" {}
data "aws_region" "current" {}

locals {
  account   = data.aws_caller_identity.current.account_id
  partition = data.aws_partition.current.partition
  region    = data.aws_region.current.region

  oidc_host    = "token.actions.githubusercontent.com"
  provider_arn = var.create_oidc_provider ? aws_iam_openid_connect_provider.github[0].arn : data.aws_iam_openid_connect_provider.github[0].arn

  # The token subjects each role trusts. The repository uses GitHub's immutable subject format,
  # repo:<owner>@<owner id>/<repo>@<repo id>:…, so a renamed account or a deleted and re-created
  # repository with the same name can't match. Only that form is trusted.
  repo = "repo:${split("/", var.github_repository)[0]}@${var.github_owner_id}/${split("/", var.github_repository)[1]}@${var.github_repository_id}"
  subjects = {
    # The release pipeline's staging and production jobs, and the rollback workflow.
    release = ["${local.repo}:environment:staging", "${local.repo}:environment:production"]
    # terraform plan: on pull requests, and on main before the apply job.
    plan = ["${local.repo}:pull_request", "${local.repo}:ref:refs/heads/main"]
    # terraform apply: only jobs in the "infrastructure" environment (main only, required reviewer).
    apply = ["${local.repo}:environment:infrastructure"]
  }

  contact_function_arn = "arn:${local.partition}:lambda:${local.region}:${local.account}:function:${var.contact_function_name}"
  state_bucket_arn     = "arn:${local.partition}:s3:::${var.state_bucket_name}"
  # Everything this project owns is named <name>-…; S3 and Lambda are scoped to that.
  project_buckets   = "arn:${local.partition}:s3:::${var.name}-*"
  project_functions = "arn:${local.partition}:lambda:${local.region}:${local.account}:function:${var.name}-*"
}

resource "aws_iam_openid_connect_provider" "github" {
  count = var.create_oidc_provider ? 1 : 0

  url            = "https://${local.oidc_host}"
  client_id_list = ["sts.amazonaws.com"]
}

data "aws_iam_openid_connect_provider" "github" {
  count = var.create_oidc_provider ? 0 : 1

  url = "https://${local.oidc_host}"
}

data "aws_iam_policy_document" "trust" {
  for_each = local.subjects

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [local.provider_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.oidc_host}:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.oidc_host}:sub"
      values   = each.value
    }
  }
}

resource "aws_iam_role" "github" {
  for_each = local.subjects

  name                 = "${var.name}-${each.key}"
  description          = "GitHub Actions (${var.github_repository}): ${each.key}."
  assume_role_policy   = data.aws_iam_policy_document.trust[each.key].json
  permissions_boundary = aws_iam_policy.boundary.arn
  max_session_duration = 3600
}
