import { test, expect } from '@playwright/test';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:2500/api';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:2600';

async function fetchJson(url: string, init?: RequestInit) {
  const started = Date.now();
  const res = await fetch(url, init);
  const durationMs = Date.now() - started;
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    // ignore
  }
  return { ok: res.ok, status: res.status, data, durationMs };
}

test.describe('Frontend <-> Backend integration', () => {
  test('Environment up: backend endpoints available (handshake)', async () => {
    const health = await fetchJson(`${BACKEND_URL}/health`);
    expect(health.ok, `Health failed: ${JSON.stringify(health)}`).toBeTruthy();
    expect(health.status).toBe(200);
    expect(health.data?.status).toBe('up');

    // Swagger/docs reachable (basic GET)
    const docsResp = await fetch(`${BACKEND_URL}/docs`);
    expect(docsResp.ok).toBeTruthy();
  });

  test('Full request flow: frontend -> backend -> response', async ({ page }) => {
    // 1) Frontend landing/home should render
    const started = Date.now();
    await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
    const firstPaintMs = Date.now() - started;
    expect(firstPaintMs).toBeLessThan(5000);

    // 2) Backend search API from the browser context
    const apiStarted = Date.now();
    const response = await page.evaluate(async (backendUrl) => {
      const res = await fetch(`${backendUrl}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'workflow', type: 'WORKFLOW' }),
      });
      const json = await res.json();
      return { ok: res.ok, status: res.status, json };
    }, BACKEND_URL);
    const apiDuration = Date.now() - apiStarted;

    expect(response.ok, `search failed: ${JSON.stringify(response)}`).toBeTruthy();
    expect(response.status).toBeLessThan(300);
    expect(apiDuration).toBeLessThan(1500);
    expect(response.json).toHaveProperty('results');
  });

  test('Error handling: invalid credentials and invalid payloads', async () => {
    // Invalid login
    const badLogin = await fetchJson(`${BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid@example.com', password: 'wrong' }),
    });
    expect(badLogin.ok).toBeFalsy();
    expect([400, 401]).toContain(badLogin.status);

    // Invalid body (missing fields)
    const badIndex = await fetchJson(`${BACKEND_URL}/search/index`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(badIndex.ok).toBeFalsy();
    expect(badIndex.status).toBeGreaterThanOrEqual(400);
  });

  test('Performance: health and search respond within limits', async () => {
    const tryFetch = async (fn: () => Promise<{ durationMs: number; ok?: boolean }>) => {
      for (let i = 0; i < 3; i++) {
        try {
          const r = await fn();
          return r;
        } catch {
          if (i === 2) throw new Error('fetch failed after retries');
          await new Promise((res) => setTimeout(res, 200));
        }
      }
      throw new Error('unreachable');
    };

    const health = await tryFetch(async () => await fetchJson(`${BACKEND_URL}/health`));
    expect(health.durationMs).toBeLessThan(1500);

    const search = await tryFetch(async () =>
      await fetchJson(`${BACKEND_URL}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'ai', type: 'WORKFLOW' }),
      }),
    );
    expect(search.ok).toBeTruthy();
    expect(search.durationMs).toBeLessThan(2000);
  });
});


