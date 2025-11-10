/*
  Simple smoke test runner for the NestJS API.
  It logs concise pass/fail for each route and prints a summary at the end.
*/

const baseUrl = process.env.BASE_URL || 'http://localhost:2500/api';

const jsonHeaders = { 'Content-Type': 'application/json' };

/**
 * Minimal fetch wrapper with timeout and JSON handling
 */
async function request(path, options = {}, token) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 10000);
  const headers = { ...jsonHeaders, ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(`${baseUrl}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await res.json().catch(() => ({})) : await res.text();
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: err?.message || String(err) } };
  } finally {
    clearTimeout(timeout);
  }
}

function logResult(name, ok, status, detail) {
  const icon = ok ? '✅' : '❌';
  const short = typeof detail === 'string' ? detail : (detail && detail.message) || '';
  console.log(`${icon} ${name} (${status})${short ? ` - ${short}` : ''}`);
}

async function getOrCreateUser() {
  // Try login first; if unauthorized, attempt register then login again
  const email = process.env.SMOKE_EMAIL || 'smoke.user@example.com';
  const password = process.env.SMOKE_PASSWORD || 'SmokeUser#123';
  const name = 'Smoke User';

  const tryLogin = async () => request('/auth/login', { method: 'POST', body: { email, password } });
  let login = await tryLogin();
  if (!login.ok && login.status === 401) {
    const reg = await request('/auth/register', { method: 'POST', body: { email, password, name } });
    logResult('POST /auth/register', reg.ok, reg.status, reg.data);
    login = await tryLogin();
  }
  logResult('POST /auth/login', login.ok, login.status, login.data);
  if (!login.ok) return { token: null, refreshToken: null, user: null };

  const accessToken = login.data?.accessToken || login.data?.access_token;
  const refreshToken = login.data?.refreshToken || login.data?.refresh_token;
  const user = login.data?.user || null;
  return { token: accessToken, refreshToken, user };
}

async function run() {
  const failures = [];

  // Public endpoints
  const health = await request('/health');
  logResult('GET /health', health.ok, health.status, health.data);
  if (!health.ok) failures.push({ name: 'GET /health', res: health });

  const search = await request('/search', { method: 'POST', body: { query: 'workflow', type: 'WORKFLOW' } });
  logResult('POST /search', search.ok, search.status, search.data);
  if (!search.ok) failures.push({ name: 'POST /search', res: search });

  // Auth and token
  const { token, refreshToken } = await getOrCreateUser();
  if (!token) failures.push({ name: 'auth/login', res: { status: 401, data: 'unable to obtain token' } });

  if (refreshToken) {
    const refresh = await request('/auth/refresh', { method: 'POST', body: { refreshToken } });
    logResult('POST /auth/refresh', refresh.ok, refresh.status, refresh.data);
    if (!refresh.ok) failures.push({ name: 'POST /auth/refresh', res: refresh });
  }

  // Protected endpoints
  if (token) {
    const profile = await request('/auth/profile', {}, token);
    logResult('GET /auth/profile', profile.ok, profile.status, profile.data);
    if (!profile.ok) failures.push({ name: 'GET /auth/profile', res: profile });

    const usersMe = await request('/users/me', {}, token);
    logResult('GET /users/me', usersMe.ok, usersMe.status, usersMe.data);
    if (!usersMe.ok) failures.push({ name: 'GET /users/me', res: usersMe });

    const usersProfile = await request('/users/profile', {}, token);
    logResult('GET /users/profile', usersProfile.ok, usersProfile.status, usersProfile.data);
    if (!usersProfile.ok) failures.push({ name: 'GET /users/profile', res: usersProfile });

    // Workflows CRUD minimal flow
    const created = await request('/workflows', { method: 'POST', body: { name: 'Smoke WF', type: 'APPROVAL' } }, token);
    logResult('POST /workflows', created.ok, created.status, created.data);
    if (!created.ok) failures.push({ name: 'POST /workflows', res: created });

    const listed = await request('/workflows', {}, token);
    logResult('GET /workflows', listed.ok, listed.status, listed.data);
    if (!listed.ok) failures.push({ name: 'GET /workflows', res: listed });

    const id = created.data?.id || (Array.isArray(listed.data) && listed.data[0]?.id);
    if (id) {
      const got = await request(`/workflows/${id}`, {}, token);
      logResult('GET /workflows/:id', got.ok, got.status, got.data);
      if (!got.ok) failures.push({ name: 'GET /workflows/:id', res: got });

      const patched = await request(`/workflows/${id}`, { method: 'PATCH', body: { name: 'Smoke WF Updated' } }, token);
      logResult('PATCH /workflows/:id', patched.ok, patched.status, patched.data);
      if (!patched.ok) failures.push({ name: 'PATCH /workflows/:id', res: patched });

      const deleted = await request(`/workflows/${id}`, { method: 'DELETE' }, token);
      logResult('DELETE /workflows/:id', deleted.ok, deleted.status, deleted.data);
      if (!deleted.ok) failures.push({ name: 'DELETE /workflows/:id', res: deleted });
    }

    // AI endpoints
    const aiAnalyze = await request('/ai/analyze', { method: 'POST', body: { code: 'function x(){return 1}', language: 'javascript' } }, token);
    logResult('POST /ai/analyze', aiAnalyze.ok, aiAnalyze.status, aiAnalyze.data);
    if (!aiAnalyze.ok) failures.push({ name: 'POST /ai/analyze', res: aiAnalyze });

    const aiMetrics = await request('/ai/metrics', {}, token);
    logResult('GET /ai/metrics', aiMetrics.ok, aiMetrics.status, aiMetrics.data);
    if (!aiMetrics.ok) failures.push({ name: 'GET /ai/metrics', res: aiMetrics });

    const aiCreate = await request('/ai/sessions', { method: 'POST', body: { name: 'Smoke Session', model: 'gpt-4', provider: 'OPENAI' } }, token);
    logResult('POST /ai/sessions', aiCreate.ok, aiCreate.status, aiCreate.data);
    if (!aiCreate.ok) failures.push({ name: 'POST /ai/sessions', res: aiCreate });

    const aiList = await request('/ai/sessions', {}, token);
    logResult('GET /ai/sessions', aiList.ok, aiList.status, aiList.data);
    if (!aiList.ok) failures.push({ name: 'GET /ai/sessions', res: aiList });

    const sid = aiCreate.data?.id || (Array.isArray(aiList.data) && aiList.data[0]?.id);
    if (sid) {
      const aiGet = await request(`/ai/sessions/${sid}`, {}, token);
      logResult('GET /ai/sessions/:id', aiGet.ok, aiGet.status, aiGet.data);
      if (!aiGet.ok) failures.push({ name: 'GET /ai/sessions/:id', res: aiGet });

      const aiPatch = await request(`/ai/sessions/${sid}`, { method: 'PATCH', body: { name: 'Smoke Session Updated' } }, token);
      logResult('PATCH /ai/sessions/:id', aiPatch.ok, aiPatch.status, aiPatch.data);
      if (!aiPatch.ok) failures.push({ name: 'PATCH /ai/sessions/:id', res: aiPatch });

      const aiDelete = await request(`/ai/sessions/${sid}`, { method: 'DELETE' }, token);
      logResult('DELETE /ai/sessions/:id', aiDelete.ok, aiDelete.status, aiDelete.data);
      if (!aiDelete.ok) failures.push({ name: 'DELETE /ai/sessions/:id', res: aiDelete });
    }
  }

  // Summary
  const passed = failures.length === 0;
  console.log('\n==== Smoke Test Summary ====');
  console.log(passed ? '✅ All endpoints passed' : `❌ Failures: ${failures.length}`);
  if (!passed) {
    for (const f of failures) {
      console.log(`- ${f.name}: status ${f.res.status}`);
      try {
        console.log(JSON.stringify(f.res.data, null, 2));
      } catch {
        console.log(String(f.res.data));
      }
    }
    process.exitCode = 1;
  }
}

run().catch((e) => {
  console.error('Smoke test crashed:', e);
  process.exit(1);
});


