#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:2500/api}"
EMAIL="${SMOKE_EMAIL:-curl.smoke@example.com}"
PASSWORD="${SMOKE_PASSWORD:-CurlSmoke#123}"

pass() { echo "✅ $1 ($2)"; }
fail() { echo "❌ $1 ($2)"; }
request() {
  local method="$1" path="$2" body="${3:-}" token="${4:-}"
  local hdr=(-H 'Content-Type: application/json')
  if [[ -n "$token" ]]; then hdr+=(-H "Authorization: Bearer $token"); fi
  local data=()
  if [[ -n "$body" ]]; then data=(--data "$body"); fi
  curl -sS -o /tmp/curl_body.json -w '%{http_code}' -X "$method" "${BASE_URL}${path}" "${hdr[@]}" "${data[@]}"
}

failures=0

code=$(request GET /health)
[[ "$code" == 2* ]] && pass "GET /health" "$code" || { fail "GET /health" "$code"; failures=$((failures+1)); }

code=$(request POST /search '{"query":"workflow","type":"WORKFLOW"}')
[[ "$code" == 2* ]] && pass "POST /search" "$code" || { fail "POST /search" "$code"; failures=$((failures+1)); }

code=$(request POST /auth/login "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
if [[ "$code" == 401 ]]; then
  code=$(request POST /auth/register "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"name\":\"Curl Smoke\"}")
  [[ "$code" == 2* ]] && pass "POST /auth/register" "$code" || fail "POST /auth/register" "$code"
  code=$(request POST /auth/login "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
fi
if [[ "$code" != 2* ]]; then fail "POST /auth/login" "$code"; failures=$((failures+1)); fi
access=$(jq -r '.accessToken // .access_token' /tmp/curl_body.json)
refresh=$(jq -r '.refreshToken // .refresh_token' /tmp/curl_body.json)

if [[ "$refresh" != "null" ]]; then
  code=$(request POST /auth/refresh "{\"refreshToken\":\"$refresh\"}")
  [[ "$code" == 2* ]] && pass "POST /auth/refresh" "$code" || { fail "POST /auth/refresh" "$code"; failures=$((failures+1)); }
fi

for spec in \
  'GET /auth/profile /auth/profile' \
  'GET /users/me /users/me' \
  'GET /users/profile /users/profile'
 do
  read -r m name path <<<"$spec"
  code=$(request "$m" "$path" '' "$access")
  [[ "$code" == 2* ]] && pass "$name" "$code" || { fail "$name" "$code"; failures=$((failures+1)); }
 done

code=$(request POST /workflows '{"name":"Curl Smoke WF","type":"APPROVAL"}' "$access")
[[ "$code" == 2* ]] && pass "POST /workflows" "$code" || { fail "POST /workflows" "$code"; failures=$((failures+1)); }
wid=$(jq -r '.id' /tmp/curl_body.json)

code=$(request GET /workflows '' "$access"); [[ "$code" == 2* ]] && pass "GET /workflows" "$code" || { fail "GET /workflows" "$code"; failures=$((failures+1)); }
if [[ -z "$wid" || "$wid" == "null" ]]; then wid=$(jq -r '.[0].id' /tmp/curl_body.json); fi

if [[ -n "$wid" && "$wid" != "null" ]]; then
  code=$(request GET "/workflows/$wid" '' "$access"); [[ "$code" == 2* ]] && pass "GET /workflows/:id" "$code" || { fail "GET /workflows/:id" "$code"; failures=$((failures+1)); }
  code=$(request PATCH "/workflows/$wid" '{"name":"Curl WF Updated"}' "$access"); [[ "$code" == 2* ]] && pass "PATCH /workflows/:id" "$code" || { fail "PATCH /workflows/:id" "$code"; failures=$((failures+1)); }
  code=$(request DELETE "/workflows/$wid" '' "$access"); [[ "$code" == 2* ]] && pass "DELETE /workflows/:id" "$code" || { fail "DELETE /workflows/:id" "$code"; failures=$((failures+1)); }
fi

code=$(request POST /ai/analyze '{"code":"function x(){return 1}","language":"javascript"}' "$access"); [[ "$code" == 2* ]] && pass "POST /ai/analyze" "$code" || { fail "POST /ai/analyze" "$code"; failures=$((failures+1)); }
code=$(request GET /ai/metrics '' "$access"); [[ "$code" == 2* ]] && pass "GET /ai/metrics" "$code" || { fail "GET /ai/metrics" "$code"; failures=$((failures+1)); }
code=$(request POST /ai/sessions '{"name":"Curl Smoke Session","model":"gpt-4","provider":"OPENAI"}' "$access"); [[ "$code" == 2* ]] && pass "POST /ai/sessions" "$code" || { fail "POST /ai/sessions" "$code"; failures=$((failures+1)); }
sid=$(jq -r '.id' /tmp/curl_body.json)
code=$(request GET /ai/sessions '' "$access"); [[ "$code" == 2* ]] && pass "GET /ai/sessions" "$code" || { fail "GET /ai/sessions" "$code"; failures=$((failures+1)); }
if [[ -z "$sid" || "$sid" == "null" ]]; then sid=$(jq -r '.[0].id' /tmp/curl_body.json); fi

if [[ -n "$sid" && "$sid" != "null" ]]; then
  code=$(request GET "/ai/sessions/$sid" '' "$access"); [[ "$code" == 2* ]] && pass "GET /ai/sessions/:id" "$code" || { fail "GET /ai/sessions/:id" "$code"; failures=$((failures+1)); }
  code=$(request PATCH "/ai/sessions/$sid" '{"name":"Curl Session Updated"}' "$access"); [[ "$code" == 2* ]] && pass "PATCH /ai/sessions/:id" "$code" || { fail "PATCH /ai/sessions/:id" "$code"; failures=$((failures+1)); }
  code=$(request DELETE "/ai/sessions/$sid" '' "$access"); [[ "$code" == 2* ]] && pass "DELETE /ai/sessions/:id" "$code" || { fail "DELETE /ai/sessions/:id" "$code"; failures=$((failures+1)); }
fi

echo
if [[ $failures -gt 0 ]]; then
  echo "==== curl Smoke Summary ===="
  echo "❌ Failures: $failures"
  exit 1
else
  echo "==== curl Smoke Summary ===="
  echo "✅ All endpoints passed"
fi
