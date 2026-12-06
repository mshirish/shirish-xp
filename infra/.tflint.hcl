# tflint for every stack under infra/ (run from infra/: tflint --init && tflint --recursive --config "$PWD/.tflint.hcl").
config {
  call_module_type = "local"
}

plugin "terraform" {
  enabled = true
  preset  = "recommended"
}

plugin "aws" {
  enabled = true
  version = "0.50.0"
  source  = "github.com/terraform-linters/tflint-ruleset-aws"
}
