import { test, expect, request } from '@playwright/test';

const apiURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:2500/api';

async function createUser(ctx: any, email: string, password: string) {
  const res = await ctx.post(`${apiURL}/auth/register`, {
    data: { name: 'Smoke User', email, password },
  });
  if (!res.ok()) {
    // try login if already exists
    const login = await ctx.post(`${apiURL}/auth/login`, {
      data: { email, password },
    });
    expect(login.ok()).toBeTruthy();
    return await login.json();
  }
  return await res.json();
}

test.describe('API Smoke', () => {
  test('health, auth, workflows minimal flow', async () => {
    const ctx = await request.newContext();

    // Health
    const health = await ctx.get(`${apiURL}/health`);
    expect(health.ok()).toBeTruthy();

    // Auth
    const email = `smoke_${Date.now()}@example.com`;
    const password = 'Password123';
    const auth = await createUser(ctx, email, password);
    expect(auth.accessToken).toBeTruthy();

    // Workflows - create, list
    const createWf = await ctx.post(`${apiURL}/workflows`, {
      data: {
        name: `WF ${Date.now()}`,
        type: 'PROCESS',
        description: 'Workflow de teste E2E',
      },
      headers: { Authorization: `Bearer ${auth.accessToken}` },
    });
    expect(createWf.ok()).toBeTruthy();

    const listWf = await ctx.get(`${apiURL}/workflows?limit=1`, {
      headers: { Authorization: `Bearer ${auth.accessToken}` },
    });
    expect(listWf.ok()).toBeTruthy();
  });
});

