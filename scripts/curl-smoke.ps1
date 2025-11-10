Param(
  [string]$BaseUrl = "http://localhost:2500/api",
  [string]$Email = "curl.smoke@example.com",
  [string]$Password = "CurlSmoke#123"
)

$ErrorActionPreference = 'Stop'

function Write-Result {
  param([string]$Name, [bool]$Ok, [int]$Status)
  $icon = if ($Ok) { '✅' } else { '❌' }
  Write-Host "$icon $Name ($Status)"
}

function Invoke-Json {
  param([string]$Method, [string]$Path, [object]$Body = $null, [string]$Token = $null)
  $headers = @{ 'Content-Type' = 'application/json' }
  if ($Token) { $headers['Authorization'] = "Bearer $Token" }
  try {
    $resp = Invoke-RestMethod -Method $Method -Uri ($BaseUrl + $Path) -Headers $headers -Body ($Body | ConvertTo-Json -Depth 10) -SkipHttpErrorCheck -ErrorAction SilentlyContinue
  } catch {
    return @{ ok = $false; status = 0; data = @{ error = $_.Exception.Message } }
  }
  # PowerShell v7: for non-2xx, Invoke-RestMethod returns the parsed content (if JSON) or a WebResponseObject; handle both
  $status = 200
  $data = $null
  if ($null -ne $resp.PSObject.Properties['StatusCode']) {
    $status = [int]$resp.StatusCode
    if ($null -ne $resp.Content -and $resp.Content -ne '') {
      try { $data = $resp.Content | ConvertFrom-Json -Depth 10 } catch { $data = $resp.Content }
    }
  } else {
    $status = 200
    $data = $resp
  }
  return @{ ok = ($status -ge 200 -and $status -lt 300); status = $status; data = $data }
}

$failures = @()

# Public endpoints
$health = Invoke-Json GET '/health'
Write-Result 'GET /health' $health.ok $health.status
if (-not $health.ok) { $failures += @{ name='GET /health'; res=$health } }

$search = Invoke-Json POST '/search' @{ query = 'workflow'; type = 'WORKFLOW' }
Write-Result 'POST /search' $search.ok $search.status
if (-not $search.ok) { $failures += @{ name='POST /search'; res=$search } }

# Auth: register if needed, then login
$login = Invoke-Json POST '/auth/login' @{ email = $Email; password = $Password }
if (-not $login.ok -and $login.status -eq 401) {
  $reg = Invoke-Json POST '/auth/register' @{ email = $Email; password = $Password; name = 'Curl Smoke' }
  Write-Result 'POST /auth/register' $reg.ok $reg.status
  $login = Invoke-Json POST '/auth/login' @{ email = $Email; password = $Password }
}
Write-Result 'POST /auth/login' $login.ok $login.status
if (-not $login.ok) { $failures += @{ name='POST /auth/login'; res=$login } }

$accessToken = $login.data.accessToken
if (-not $accessToken) { $accessToken = $login.data.access_token }
$refreshToken = $login.data.refreshToken
if (-not $refreshToken) { $refreshToken = $login.data.refresh_token }

if ($refreshToken) {
  $refresh = Invoke-Json POST '/auth/refresh' @{ refreshToken = $refreshToken }
  Write-Result 'POST /auth/refresh' $refresh.ok $refresh.status
  if (-not $refresh.ok) { $failures += @{ name='POST /auth/refresh'; res=$refresh } }
}

# Protected endpoints
if ($accessToken) {
  foreach ($r in @(
    @{ name='GET /auth/profile'; method='GET'; path='/auth/profile' },
    @{ name='GET /users/me'; method='GET'; path='/users/me' },
    @{ name='GET /users/profile'; method='GET'; path='/users/profile' }
  )) {
    $res = Invoke-Json $r.method $r.path $null $accessToken
    Write-Result $r.name $res.ok $res.status
    if (-not $res.ok) { $failures += @{ name=$r.name; res=$res } }
  }

  # Workflows CRUD
  $wfCreate = Invoke-Json POST '/workflows' @{ name='Curl Smoke WF'; type='APPROVAL' } $accessToken
  Write-Result 'POST /workflows' $wfCreate.ok $wfCreate.status
  if (-not $wfCreate.ok) { $failures += @{ name='POST /workflows'; res=$wfCreate } }

  $wfList = Invoke-Json GET '/workflows' $null $accessToken
  Write-Result 'GET /workflows' $wfList.ok $wfList.status
  if (-not $wfList.ok) { $failures += @{ name='GET /workflows'; res=$wfList } }

  $wfId = $wfCreate.data.id
  if (-not $wfId -and $wfList.data.Count -gt 0) { $wfId = $wfList.data[0].id }
  if ($wfId) {
    $wfGet = Invoke-Json GET "/workflows/$wfId" $null $accessToken
    Write-Result 'GET /workflows/:id' $wfGet.ok $wfGet.status
    if (-not $wfGet.ok) { $failures += @{ name='GET /workflows/:id'; res=$wfGet } }

    $wfPatch = Invoke-Json PATCH "/workflows/$wfId" @{ name='Curl WF Updated' } $accessToken
    Write-Result 'PATCH /workflows/:id' $wfPatch.ok $wfPatch.status
    if (-not $wfPatch.ok) { $failures += @{ name='PATCH /workflows/:id'; res=$wfPatch } }

    $wfDel = Invoke-Json DELETE "/workflows/$wfId" $null $accessToken
    Write-Result 'DELETE /workflows/:id' $wfDel.ok $wfDel.status
    if (-not $wfDel.ok) { $failures += @{ name='DELETE /workflows/:id'; res=$wfDel } }
  }

  # AI endpoints
  $aiAnalyze = Invoke-Json POST '/ai/analyze' @{ code='function x(){return 1}'; language='javascript' } $accessToken
  Write-Result 'POST /ai/analyze' $aiAnalyze.ok $aiAnalyze.status
  if (-not $aiAnalyze.ok) { $failures += @{ name='POST /ai/analyze'; res=$aiAnalyze } }

  $aiMetrics = Invoke-Json GET '/ai/metrics' $null $accessToken
  Write-Result 'GET /ai/metrics' $aiMetrics.ok $aiMetrics.status
  if (-not $aiMetrics.ok) { $failures += @{ name='GET /ai/metrics'; res=$aiMetrics } }

  $aiCreate = Invoke-Json POST '/ai/sessions' @{ name='Curl Smoke Session'; model='gpt-4'; provider='OPENAI' } $accessToken
  Write-Result 'POST /ai/sessions' $aiCreate.ok $aiCreate.status
  if (-not $aiCreate.ok) { $failures += @{ name='POST /ai/sessions'; res=$aiCreate } }

  $aiList = Invoke-Json GET '/ai/sessions' $null $accessToken
  Write-Result 'GET /ai/sessions' $aiList.ok $aiList.status
  if (-not $aiList.ok) { $failures += @{ name='GET /ai/sessions'; res=$aiList } }

  $sid = $aiCreate.data.id
  if (-not $sid -and $aiList.data.Count -gt 0) { $sid = $aiList.data[0].id }
  if ($sid) {
    $aiGet = Invoke-Json GET "/ai/sessions/$sid" $null $accessToken
    Write-Result 'GET /ai/sessions/:id' $aiGet.ok $aiGet.status
    if (-not $aiGet.ok) { $failures += @{ name='GET /ai/sessions/:id'; res=$aiGet } }

    $aiPatch = Invoke-Json PATCH "/ai/sessions/$sid" @{ name='Curl Session Updated' } $accessToken
    Write-Result 'PATCH /ai/sessions/:id' $aiPatch.ok $aiPatch.status
    if (-not $aiPatch.ok) { $failures += @{ name='PATCH /ai/sessions/:id'; res=$aiPatch } }

    $aiDel = Invoke-Json DELETE "/ai/sessions/$sid" $null $accessToken
    Write-Result 'DELETE /ai/sessions/:id' $aiDel.ok $aiDel.status
    if (-not $aiDel.ok) { $failures += @{ name='DELETE /ai/sessions/:id'; res=$aiDel } }
  }
}

if ($failures.Count -gt 0) {
  Write-Host "`n==== curl Smoke Summary ===="
  Write-Host "❌ Failures: $($failures.Count)"
  foreach ($f in $failures) {
    Write-Host "- $($f.name): status $($f.res.status)"
    try { $f.res.data | ConvertTo-Json -Depth 10 } catch { $f.res.data | Out-String }
  }
  exit 1
} else {
  Write-Host "`n==== curl Smoke Summary ===="
  Write-Host '✅ All endpoints passed'
}


