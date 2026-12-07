# github-oidc

How GitHub Actions gets into AWS without keys: the account's GitHub OIDC provider, three roles, and the permission boundary every project role carries.

Each workflow job asks GitHub for a short-lived OIDC token (`permissions: id-token: write`), and `aws-actions/configure-aws-credentials` trades it for one role's temporary credentials. AWS accepts only if the token's audience is `sts.amazonaws.com` and its **subject** matches one the role trusts exactly. Nothing to store, nothing to rotate.

The repository uses GitHub's **immutable subject** format (`gh api repos/mshirish/shirish-xp/actions/oidc/customization/sub` shows `use_immutable_subject: true`), so subjects are `repo:<owner>@<owner id>/<repo>@<repo id>:…`, for example `repo:mshirish@104812313/shirish-xp@1475038679:pull_request`. The ids are inputs (`github_owner_id`, `github_repository_id`); only this form is trusted, so a renamed account or a re-created repository with the same name can't assume the roles. If you ever turn immutable subjects off, the roles stop matching until the trust changes back.

## Roles

| Role | Trusted subject (`repo:mshirish@104812313/shirish-xp@1475038679:…`) | May do | Why this much |
|---|---|---|---|
| `shirish-xp-release` | `environment:staging`, `environment:production` | List and `PutObject` under `releases/*`; `DeleteObject` there for pruning; never `releases/placeholder/*`. `DescribeKeyValueStore`, `GetKey`, `PutKey` on the release KeyValueStore. `PublishVersion`, `UpdateAlias`, `GetAlias` on `shirish-xp-contact`. | Exactly what releasing, rolling back and pruning take. It can't touch CloudFront config, IAM or anything outside `releases/`. A leaked release token can at worst point a stage at an existing release. |
| `shirish-xp-plan` | `pull_request`, `ref:refs/heads/main` | Describe/Get/List on the services Terraform manages. S3 and Lambda reads only on `shirish-xp-*`. Reads the state (plans run with `-lock=false`). | Pull requests run branch code, so this role is read-only. |
| `shirish-xp-apply` | `environment:infrastructure` | Exactly the actions Terraform calls for today's resources, each scoped: S3 buckets, IAM roles and policies, CloudFront functions and the budget named `shirish-xp-*`; this account's CloudFront distributions, KeyValueStores, OACs and header policies; objects only under `releases/placeholder/`; Route 53 only in the domain's hosted zone and only for `shirishmaharjan.dev` and names under it; ACM certificates only for those names; in the state bucket only `prod/terraform.tfstate` (read, write) and its `.tflock`. Prompt D adds its services' actions with its resources. | Applying Terraform needs it. It's only reachable from a job that waited for your approval in the `infrastructure` environment, which only `main` may deploy to. |

## The boundary (`shirish-xp-boundary`)

Every role named `shirish-xp-*` carries it: these three, and in Prompt D the contact Lambda's execution role. A role can never exceed its boundary, whatever gets attached to it. The boundary:

- allows only this project's services (API Gateway, Budgets, CloudFront and its KeyValueStore, CloudWatch, IAM, Lambda, Logs, S3, SES, SNS, WAF);
- denies IAM writes to anything but `shirish-xp-*` roles and policies and the GitHub OIDC provider, so no users, no access keys, no other roles;
- denies creating a role, or changing its boundary, unless it's this boundary, and denies removing any boundary;
- denies editing the boundary policy itself;
- denies changing the state bucket's policy or public access block, or deleting the bucket.

So the apply role can't escalate. Anything it creates or edits stays inside the boundary.

**Changes to the boundary, or to this module's roles' trust, are applied locally** with your admin SSO session (`terraform apply` in `envs/prod`), not by CI. The boundary blocks CI from editing itself, on purpose.

## Notes

- Only one GitHub OIDC provider can exist per account. If the account already has one, set `create_oidc_provider = false`.
- The `infrastructure` environment's **deployment branch rule** (main only) is what restricts the apply role to `main`. GitHub puts the environment in the token's subject, not the branch.
- Prompt D's contact release step also needs `lambda:UpdateFunctionCode` (and `GetFunctionConfiguration` to wait for it) to upload new code before `PublishVersion`. That prompt adds both to the release role, scoped to `shirish-xp-contact`.
