#!/usr/bin/env bash
# Tests for exists.sh, upload.sh and pointer.sh against a fake `aws` (no AWS needed).
#   bash scripts/release/release-scripts.test.sh      (CI runs it; npm run test:release)
# The fake keeps "the bucket" in a directory and answers the exact calls the scripts make. Its
# answer to the existence query can be forced (FAKE_EXISTS_ANSWER) to replay the CLI's "None",
# the answer that once skipped a release's upload.
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
sha=0123456789abcdef0123456789abcdef01234567
pass=0
failures=0

# --- the fake aws ------------------------------------------------------------------------------
mkdir -p "$work/bin"
cat > "$work/bin/aws" <<'FAKE'
#!/usr/bin/env bash
# Fake aws CLI: FAKE_BUCKET_DIR is the bucket, every call is appended to FAKE_LOG.
set -uo pipefail
echo "aws $*" >> "$FAKE_LOG"
arg() { local want="$1"; shift; while (($#)); do [[ "$1" == "$want" ]] && { echo "$2"; return; }; shift; done; }
case "$1 $2" in
  "s3api list-objects-v2")
    prefix=$(arg --prefix "$@")
    # The real CLI: auto-pagination drops KeyCount, so --query KeyCount answers "None".
    if [[ "$(arg --query "$@")" == "KeyCount" && " $* " != *" --no-paginate "* ]]; then echo None; exit 0; fi
    if [[ " $* " == *" --no-paginate "* ]]; then # exists.sh: exact key → 0 or 1
      if [[ -n "${FAKE_EXISTS_ANSWER:-}" ]]; then echo "$FAKE_EXISTS_ANSWER"; exit 0; fi
      [[ -f "$FAKE_BUCKET_DIR/$prefix" ]] && echo 1 || echo 0
    else # upload.sh verify: Contents[].Key as JSON
      (cd "$FAKE_BUCKET_DIR" && find . -type f | sed 's|^\./||' | grep "^$prefix" || true) |
        awk 'BEGIN{printf "["} {printf "%s\"%s\"", (NR>1?",":""), $0} END{print "]"}'
    fi
    ;;
  "s3 cp")
    [[ -n "${FAKE_CP_NOOP:-}" ]] && exit 0 # an upload that "succeeds" but writes nothing
    src="$3"; dst="${4#s3://*/}"; excludes=()
    for ((i = 5; i <= $#; i++)); do [[ "${!i}" == "--exclude" ]] && { j=$((i + 1)); excludes+=("${!j}"); }; done
    if [[ " $* " == *" --recursive "* ]]; then
      (cd "$src" && find . -type f | sed 's|^\./||') | while IFS= read -r rel; do
        for pat in "${excludes[@]+"${excludes[@]}"}"; do [[ "$rel" == $pat ]] && continue 2; done
        mkdir -p "$(dirname "$FAKE_BUCKET_DIR/$dst/$rel")" && cp "$src/$rel" "$FAKE_BUCKET_DIR/$dst/$rel"
      done
    else
      mkdir -p "$(dirname "$FAKE_BUCKET_DIR/$dst")" && cp "$src" "$FAKE_BUCKET_DIR/$dst"
    fi
    ;;
  "cloudfront-keyvaluestore describe-key-value-store") echo etag-1 ;;
  "cloudfront-keyvaluestore put-key") ;;
  *) echo "fake aws: unexpected call: $*" >&2; exit 99 ;;
esac
FAKE
chmod +x "$work/bin/aws"
export PATH="$work/bin:$PATH" SITE_BUCKET=test-bucket KVS_ARN=arn:test:kvs FAKE_LOG="$work/aws.log"

# --- helpers -----------------------------------------------------------------------------------
fresh() { # a new empty bucket, log and build
  rm -rf "$work/bucket" "$work/dist" "$work/out" && mkdir -p "$work/bucket" "$work/dist/assets"
  : > "$FAKE_LOG"; : > "$work/out"
  export FAKE_BUCKET_DIR="$work/bucket" GITHUB_OUTPUT="$work/out"
  unset FAKE_EXISTS_ANSWER FAKE_CP_NOOP
  echo '<!doctype html>' > "$work/dist/index.html"
  echo "{\"sha\":\"$sha\",\"date\":\"2026-12-06\"}" > "$work/dist/version.json"
  echo 'x' > "$work/dist/assets/app-abc123.js"
  echo 'y' > "$work/dist/robots.txt"
}
check() { # check <description> <command…>
  local name="$1"; shift
  if "$@"; then pass=$((pass + 1)); else echo "FAIL: $name"; failures=$((failures + 1)); fi
}
upload() { bash "$here/upload.sh" "$work/dist" "$sha" > "$work/stdout" 2>&1; }
uploaded() { [[ -f "$work/bucket/releases/$sha/$1" ]]; }
verified() { grep -qx 'verified=true' "$work/out"; }
copies() { grep -c '^aws s3 cp' "$FAKE_LOG"; }

# --- exists.sh ---------------------------------------------------------------------------------
fresh
bash "$here/exists.sh" "$sha"; check "exists: absent → 1" test $? -eq 1
mkdir -p "$work/bucket/releases/$sha" && echo '{}' > "$work/bucket/releases/$sha/version.json"
bash "$here/exists.sh" "$sha"; check "exists: present → 0" test $? -eq 0
fresh
mkdir -p "$work/bucket/releases/$sha" && echo '<!doctype html>' > "$work/bucket/releases/$sha/index.html"
bash "$here/exists.sh" "$sha"; check "exists: index.html without version.json → 1 (incomplete)" test $? -eq 1
FAKE_EXISTS_ANSWER=None bash "$here/exists.sh" "$sha" 2>/dev/null; check "exists: 'None' → 2" test $? -eq 2
bash "$here/exists.sh" "bad'id" 2>/dev/null; check "exists: bad id → 2" test $? -eq 2

# --- upload.sh: first upload --------------------------------------------------------------------
fresh
upload; check "upload: fresh release succeeds" test $? -eq 0
check "upload: index.html uploaded" uploaded index.html
check "upload: version.json uploaded" uploaded version.json
check "upload: assets uploaded" uploaded assets/app-abc123.js
check "upload: other files uploaded" uploaded robots.txt
check "upload: verified=true" verified
check "upload: version.json is the last upload" bash -c "grep '^aws s3 cp' '$FAKE_LOG' | tail -1 | grep -q '/version.json s3://test-bucket/releases/$sha/version.json'"
check "upload: assets cached a year" grep -q "assets s3://test-bucket/releases/$sha/assets .*max-age=31536000, immutable" "$FAKE_LOG"
check "upload: index.html revalidates" grep -q "index.html s3://test-bucket/releases/$sha/index.html .*max-age=0, must-revalidate" "$FAKE_LOG"

# --- upload.sh: skip only when version.json is really there ------------------------------------
: > "$FAKE_LOG"; : > "$work/out"
upload; check "upload: second run succeeds" test $? -eq 0
check "upload: second run copies nothing" test "$(copies)" -eq 0
check "upload: second run still verified" verified

fresh
FAKE_EXISTS_ANSWER=None upload; check "upload: 'None' from the existence check fails" test $? -ne 0
check "upload: 'None' copies nothing" test "$(copies)" -eq 0
check "upload: 'None' isn't verified" bash -c "! grep -q verified '$work/out'"

fresh
mkdir -p "$work/bucket/releases/$sha" && echo '<!doctype html>' > "$work/bucket/releases/$sha/index.html"
upload; check "upload: an incomplete release (no version.json) is uploaded again" test $? -eq 0
check "upload: … and completed" uploaded version.json

# --- upload.sh: loud failures ------------------------------------------------------------------
fresh
rm -rf "$work/dist"/* && upload; check "upload: empty build fails" test $? -ne 0
check "upload: empty build says so" grep -q 'has no files' "$work/stdout"
check "upload: empty build isn't verified" bash -c "! grep -q verified '$work/out'"

fresh
rm -rf "$work/dist" && upload; check "upload: missing build fails" test $? -ne 0

fresh
echo '{"sha":"ffffffffffffffffffffffffffffffffffffffff"}' > "$work/dist/version.json"
upload; check "upload: another sha's build fails" test $? -ne 0
check "upload: another sha's build copies nothing" test "$(copies)" -eq 0

fresh
FAKE_CP_NOOP=1 upload; check "upload: copies that write nothing fail verification" test $? -ne 0
check "upload: … naming the missing files" grep -q 'missing from releases/' "$work/stdout"
check "upload: … and not verified" bash -c "! grep -q verified '$work/out'"

# --- pointer.sh: only to releases that exist ---------------------------------------------------
fresh
bash "$here/pointer.sh" set staging "$sha" > /dev/null 2>&1; check "pointer: missing release refused" test $? -ne 0
check "pointer: missing release → no put-key" bash -c "! grep -q put-key '$FAKE_LOG'"
FAKE_EXISTS_ANSWER=None bash "$here/pointer.sh" set staging "$sha" > /dev/null 2>&1
check "pointer: unknown existence refused" test $? -ne 0
upload
bash "$here/pointer.sh" set staging "$sha" > /dev/null; check "pointer: uploaded release accepted" test $? -eq 0
check "pointer: put-key sent" grep -q "put-key --kvs-arn arn:test:kvs --key staging --value $sha" "$FAKE_LOG"
: > "$FAKE_LOG"
bash "$here/pointer.sh" set prod placeholder > /dev/null; check "pointer: placeholder accepted" test $? -eq 0

echo "release scripts: $pass passed, $failures failed"
((failures == 0))
