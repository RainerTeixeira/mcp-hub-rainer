import { test, expect, request } from '@playwright/test';

const uniqueEmail = `e2e_user_${Date.now()}@example.com`;
const password = 'Password123';

async function apiBase(context: any) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:2500/api';
  return await context.newContext({ baseURL: apiUrl });
}

test.describe('Auth E2E', () => {
  test('register → login → profile (API Integration)', async ({ request: rq }) => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:2500/api';
    
    // Step 1: Register via API
    const registerRes = await rq.post(`${apiUrl}/auth/register`, {
      data: { name: 'E2E User', email: uniqueEmail, password },
    });
    expect(registerRes.ok()).toBeTruthy();
    const registerData = await registerRes.json();
    expect(registerData.user).toBeDefined();
    expect(registerData.user.email).toBe(uniqueEmail);
    expect(registerData.accessToken).toBeTruthy();

    // Step 2: Login via API
    const loginRes = await rq.post(`${apiUrl}/auth/login`, {
      data: { email: uniqueEmail, password },
    });
    expect(loginRes.ok()).toBeTruthy();
    const loginData = await loginRes.json();
    expect(loginData.accessToken).toBeTruthy();
    const accessToken = loginData.accessToken;

    // Step 3: Get profile using the access token
    const profileRes = await rq.get(`${apiUrl}/auth/profile`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(profileRes.ok()).toBeTruthy();
    const profile = await profileRes.json();
    expect(profile.email).toBe(uniqueEmail);
    expect(profile.name).toBe('E2E User');
  });
});

