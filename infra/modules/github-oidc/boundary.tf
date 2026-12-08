# The permission boundary on every role this project owns (the three here, and the contact
# Lambda's role in Prompt D). A role can never do more than its boundary allows, whatever policies
# are attached to it later. That's what makes the apply role safe to give broad IAM rights:
#   - IAM changes only to this project's roles and policies (<name>-…) and the GitHub OIDC provider;
#   - a project role can only be created, or have its boundary changed, with this boundary on it;
#   - no role's boundary can be removed, and this policy can't be edited from CI;
#   - the Terraform state bucket's policy, public access block and the bucket itself are off limits.
# Changing this file therefore needs a local apply with your admin SSO session, not CI.

locals {
  boundary_arn = "arn:${local.partition}:iam::${local.account}:policy/${var.name}-boundary"

  # The services this project uses. Anything else is out of reach for every project role.
  project_services = [
    "acm:*",
    "apigateway:*",
    "budgets:*",
    "cloudfront-keyvaluestore:*",
    "cloudfront:*",
    "cloudwatch:*",
    "iam:*",
    "lambda:*",
    "logs:*",
    "route53:*",
    "s3:*",
    "ses:*",
    "sns:*",
    "sts:GetCallerIdentity",
    "wafv2:*",
  ]

  iam_writes = [
    "iam:Add*", "iam:Attach*", "iam:Change*", "iam:Create*", "iam:Deactivate*", "iam:Delete*",
    "iam:Detach*", "iam:Enable*", "iam:PassRole", "iam:Put*", "iam:Remove*", "iam:Reset*",
    "iam:Resync*", "iam:Set*", "iam:Tag*", "iam:Untag*", "iam:Update*", "iam:Upload*",
  ]
}

# Why the ignore (AWS-0345, s3:* and the other service wildcards): a boundary is a ceiling, not a
# grant. It lists whole services on purpose; the deny statements below do the narrowing, and each
# role's own policy grants far less (the apply role's S3 actions are listed one by one).
#trivy:ignore:AWS-0345
data "aws_iam_policy_document" "boundary" {
  statement {
    sid       = "ProjectServicesOnly"
    actions   = local.project_services
    resources = ["*"]
  }

  statement {
    sid     = "NoIamOutsideProject"
    effect  = "Deny"
    actions = local.iam_writes
    not_resources = [
      "arn:${local.partition}:iam::${local.account}:role/${var.name}-*",
      "arn:${local.partition}:iam::${local.account}:policy/${var.name}-*",
      "arn:${local.partition}:iam::${local.account}:oidc-provider/${local.oidc_host}",
    ]
  }

  statement {
    sid       = "ProjectRolesKeepTheBoundary"
    effect    = "Deny"
    actions   = ["iam:CreateRole", "iam:PutRolePermissionsBoundary"]
    resources = ["*"]

    condition {
      test     = "StringNotEquals"
      variable = "iam:PermissionsBoundary"
      values   = [local.boundary_arn]
    }
  }

  statement {
    sid       = "NoBoundaryRemoval"
    effect    = "Deny"
    actions   = ["iam:DeleteRolePermissionsBoundary"]
    resources = ["*"]
  }

  statement {
    sid    = "NoBoundaryEdits"
    effect = "Deny"
    actions = [
      "iam:CreatePolicyVersion",
      "iam:DeletePolicy",
      "iam:DeletePolicyVersion",
      "iam:SetDefaultPolicyVersion",
    ]
    resources = [local.boundary_arn]
  }

  statement {
    sid    = "StateBucketIsOffLimits"
    effect = "Deny"
    actions = [
      "s3:DeleteBucket",
      "s3:DeleteBucketPolicy",
      "s3:PutBucketPolicy",
      "s3:PutBucketPublicAccessBlock",
    ]
    resources = [local.state_bucket_arn]
  }
}

resource "aws_iam_policy" "boundary" {
  name        = "${var.name}-boundary"
  description = "Permission boundary for every ${var.name} role: project services only, IAM only on ${var.name}-* roles and policies."
  policy      = data.aws_iam_policy_document.boundary.json
}
