#!/usr/bin/env bash
# Waits until <url>/version.json reports <sha>: the edge that answers has the new pointer.
#   wait-for-release.sh <url> <sha> [timeout seconds, default 300]
set -euo pipefail
url="${1%/}"
sha="$2"
deadline=$((SECONDS + ${3:-300}))

while ((SECONDS < deadline)); do
  served=$(curl -fsS --max-time 10 "$url/version.json" 2>/dev/null | jq -r '.sha // empty' || true)
  if [[ "$served" == "$sha" ]]; then
    echo "$url serves $sha"
    exit 0
  fi
  echo "waiting: $url serves ${served:-nothing yet}"
  sleep 10
done
echo "::error::$url didn't serve $sha within ${3:-300}s" >&2
exit 1
