# What each role may do. Every role also carries the boundary (boundary.tf).

# --- release: the release pipeline (staging and production jobs) and the rollback workflow ------
# Uploads a build to releases/<sha>/, moves the KeyValueStore pointers, prunes old releases, and
# (Prompt D) releases the contact Lambda by publishing a version and moving its "live" alias.
# Nothing else: it can't change CloudFront, IAM, or anything outside releases/.
data "aws_iam_policy_document" "release" {
  statement {
    sid       = "ListReleases"
    actions   = ["s3:ListBucket"]
    resources = [var.site_bucket_arn]

    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["releases/*"]
    }
  }

  # Delete is only for pruning old releases; the pipeline never overwrites a release.
  statement {
    sid       = "UploadAndPruneReleases"
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${var.site_bucket_arn}/releases/*"]
  }

  # The placeholder page is Terraform's.
  statement {
    sid       = "LeaveThePlaceholder"
    effect    = "Deny"
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${var.site_bucket_arn}/releases/placeholder/*"]
  }

  statement {
    sid = "MoveReleasePointers"
    actions = [
      "cloudfront-keyvaluestore:DescribeKeyValueStore",
      "cloudfront-keyvaluestore:GetKey",
      "cloudfront-keyvaluestore:PutKey",
    ]
    resources = [var.release_kvs_arn]
  }

  statement {
    sid       = "ReleaseContactFunction"
    actions   = ["lambda:PublishVersion", "lambda:UpdateAlias", "lambda:GetAlias"]
    resources = [local.contact_function_arn, "${local.contact_function_arn}:*"]
  }
}

resource "aws_iam_role_policy" "release" {
  name   = "release"
  role   = aws_iam_role.github["release"].id
  policy = data.aws_iam_policy_document.release.json
}

# --- plan: terraform plan on pull requests and on main ------------------------------------------
# Reads what Terraform refreshes, and the state (plans run with -lock=false, so no lock writes).
# No writes anywhere. Pull requests run code from a branch, so this role must stay read-only.

# Why the ignore (AWS-0057, wildcards): Describe/Get/List across the services Terraform manages is
# what a refresh needs, and these read actions mostly don't support resource-level scoping. S3 and
# Lambda reads are scoped to this project's names.
#trivy:ignore:AWS-0057
data "aws_iam_policy_document" "plan" {
  statement {
    sid = "ReadProjectServices"
    actions = [
      "apigateway:GET",
      "budgets:ListTagsForResource",
      "budgets:ViewBudget",
      "cloudfront-keyvaluestore:Describe*",
      "cloudfront-keyvaluestore:Get*",
      "cloudfront-keyvaluestore:List*",
      "cloudfront:Describe*",
      "cloudfront:Get*",
      "cloudfront:List*",
      "cloudwatch:Describe*",
      "cloudwatch:ListTagsForResource",
      "iam:Get*",
      "iam:List*",
      "lambda:GetAccountSettings",
      "lambda:List*",
      "logs:Describe*",
      "logs:ListTagsForResource",
      "logs:ListTagsLogGroup",
      "ses:Get*",
      "ses:List*",
      "sns:Get*",
      "sns:List*",
      "sts:GetCallerIdentity",
      "wafv2:Get*",
      "wafv2:List*",
    ]
    resources = ["*"]
  }

  statement {
    sid       = "ReadProjectFunctions"
    actions   = ["lambda:Get*"]
    resources = [local.project_functions, "${local.project_functions}:*"]
  }

  # The site bucket's settings and Terraform's placeholder objects, and the state.
  statement {
    sid       = "ReadProjectBuckets"
    actions   = ["s3:Get*", "s3:List*"]
    resources = [local.project_buckets, "${local.project_buckets}/*"]
  }

  # The state, by name (in case the state bucket isn't named <name>-…).
  statement {
    sid       = "ReadState"
    actions   = ["s3:GetObject", "s3:ListBucket"]
    resources = [local.state_bucket_arn, "${local.state_bucket_arn}/*"]
  }
}

resource "aws_iam_role_policy" "plan" {
  name   = "plan"
  role   = aws_iam_role.github["plan"].id
  policy = data.aws_iam_policy_document.plan.json
}

# --- apply: terraform apply in the "infrastructure" environment ---------------------------------
# Creates and changes what Terraform manages. Broad on purpose, and capped by the boundary: IAM
# only on this project's roles and policies (which keep the boundary), never the state bucket's
# policy. S3 and Lambda are limited to this project's names.

# Why the ignore (AWS-0057, wildcards): applying Terraform for these services needs their write
# actions; listing each one would break with every new resource type. The boundary is the limit.
#trivy:ignore:AWS-0057
data "aws_iam_policy_document" "apply" {
  statement {
    sid = "ManageProjectServices"
    actions = [
      "apigateway:*",
      "budgets:*",
      "cloudfront-keyvaluestore:*",
      "cloudfront:*",
      "cloudwatch:*",
      "iam:*",
      "logs:*",
      "ses:*",
      "sns:*",
      "sts:GetCallerIdentity",
      "wafv2:*",
    ]
    resources = ["*"]
  }

  statement {
    sid       = "ManageProjectFunctions"
    actions   = ["lambda:*"]
    resources = [local.project_functions, "${local.project_functions}:*"]
  }

  statement {
    sid       = "LambdaAccountReads"
    actions   = ["lambda:GetAccountSettings", "lambda:List*"]
    resources = ["*"]
  }

  # The site bucket, and the state (read, write, lock file) in the state bucket.
  statement {
    sid       = "ManageProjectBuckets"
    actions   = ["s3:*"]
    resources = [local.project_buckets, "${local.project_buckets}/*"]
  }

  # The state and its lock file, by name (in case the state bucket isn't named <name>-…).
  statement {
    sid       = "ReadWriteState"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket"]
    resources = [local.state_bucket_arn, "${local.state_bucket_arn}/*"]
  }
}

resource "aws_iam_role_policy" "apply" {
  name   = "apply"
  role   = aws_iam_role.github["apply"].id
  policy = data.aws_iam_policy_document.apply.json
}
