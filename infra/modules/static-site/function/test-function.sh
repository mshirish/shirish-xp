#!/usr/bin/env bash
# Runs the viewer-request functions in CloudFront's own runtime (aws cloudfront test-function,
# read-only) with sample events, and fails if any errors or answers wrongly.
#   bash infra/modules/static-site/function/test-function.sh [LIVE|DEVELOPMENT] [domain]
# Needs AWS credentials that can describe and test the functions (your admin SSO profile).
set -uo pipefail
stage="${1:-LIVE}"
domain="${2:-shirishmaharjan.dev}"
dir="$(mktemp -d)"
trap 'rm -rf "$dir"' EXIT
# aws.exe on Windows can't open Git Bash paths such as /tmp/…; cygpath -m turns them into C:/….
file="$dir/event.json"
command -v cygpath >/dev/null && file="$(cygpath -m "$file")"
failures=0

event() { # event <host> <uri> <querystring json>
  printf '{"version":"1.0","context":{"eventType":"viewer-request"},"viewer":{"ip":"192.0.2.1"},"request":{"method":"GET","uri":"%s","querystring":%s,"headers":{"host":{"value":"%s"}},"cookies":{}}}' "$2" "$3" "$1"
}

check() { # check <function> <description> <host> <uri> <querystring json> <jq test on the output>
  local fn="$1" name="$2" etag result error output
  event "$3" "$4" "$5" > "$dir/event.json"
  etag=$(aws cloudfront describe-function --name "$fn" --stage "$stage" --query ETag --output text) || {
    echo "FAIL $fn ($stage): can't describe it"; failures=$((failures + 1)); return; }
  result=$(aws cloudfront test-function --name "$fn" --if-match "$etag" --stage "$stage" \
    --event-object "fileb://$file" --output json) || {
    echo "FAIL $fn ($stage): test-function call failed"; failures=$((failures + 1)); return; }
  error=$(jq -r '.TestResult.FunctionErrorMessage // ""' <<<"$result")
  output=$(jq -r '.TestResult.FunctionOutput // "{}"' <<<"$result")
  if [[ -n "$error" ]]; then
    echo "FAIL $fn ($stage) $name: $error"; failures=$((failures + 1))
  elif jq -e "$6" <<<"$output" >/dev/null; then
    echo "ok   $fn ($stage) $name → $(jq -c '.response // {uri: .request.uri}' <<<"$output")"
  else
    echo "FAIL $fn ($stage) $name: unexpected output $output"; failures=$((failures + 1))
  fi
}

served='.request.uri | test("^/releases/[0-9A-Za-z-]+/")'
check shirish-xp-prod-release 'apex /' "$domain" / '{}' "$served and (.request.uri | endswith(\"/index.html\"))"
check shirish-xp-prod-release 'apex /version.json' "$domain" /version.json '{}' "$served and (.request.uri | endswith(\"/version.json\"))"
check shirish-xp-prod-release 'www → apex with query' "www.$domain" /projects '{"view":{"value":"phone"},"t":{"value":"1","multiValue":[{"value":"1"},{"value":"2"}]}}' \
  ".response.statusCode == 301 and .response.headers.location.value == \"https://$domain/projects?view=phone&t=1&t=2\""
check shirish-xp-staging-release 'staging /' "staging.$domain" / '{}' "$served and (.request.uri | endswith(\"/index.html\"))"

((failures == 0)) && echo "All function checks passed ($stage)." || { echo "$failures function check(s) failed ($stage)."; exit 1; }
