/**
 * @fileoverview Test helpers for frontend tests
 * @description Utility functions to assist with common test operations
 */

import { Page } from '@playwright/test';

/**
 * Login helper for E2E tests
 * @param page Playwright page object
 * @param email User email
 * @param password User password
 */
export async function loginUser(page: Page, email: string, password: string) {
  await page.goto('/auth/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Senha').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  
  // Wait for navigation to complete
  await page.waitForURL(/.*dashboard/, { timeout: 10000 });
}

/**
 * Get access token from localStorage
 * @param page Playwright page object
 * @returns Access token or null
 */
export async function getAccessToken(page: Page): Promise<string | null> {
  return await page.evaluate(() => localStorage.getItem('access_token'));
}

/**
 * Set access token in localStorage
 * @param page Playwright page object
 * @param token Access token to set
 */
export async function setAccessToken(page: Page, token: string): Promise<void> {
  await page.evaluate((t) => localStorage.setItem('access_token', t), token);
}

/**
 * Clear authentication tokens
 * @param page Playwright page object
 */
export async function clearAuth(page: Page): Promise<void> {
  await page.evaluate(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  });
}

/**
 * Generate unique email for tests
 * @param prefix Email prefix
 * @returns Unique email address
 */
export function generateUniqueEmail(prefix = 'test'): string {
  return `${prefix}_${Date.now()}@example.com`;
}

/**
 * Wait for API response
 * @param page Playwright page object
 * @param urlPattern URL pattern to match
 * @param timeout Timeout in milliseconds
 */
export async function waitForApiResponse(
  page: Page,
  urlPattern: string | RegExp,
  timeout = 5000
) {
  return await page.waitForResponse(
    (response) => {
      const url = response.url();
      if (typeof urlPattern === 'string') {
        return url.includes(urlPattern);
      }
      return urlPattern.test(url);
    },
    { timeout }
  );
}

/**
 * Create user via API
 * @param apiUrl API base URL
 * @param name User name
 * @param email User email
 * @param password User password
 */
export async function createUserViaApi(
  apiUrl: string,
  name: string,
  email: string,
  password: string
) {
  const response = await fetch(`${apiUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create user: ${response.statusText}`);
  }

  return await response.json();
}

/**
 * Login via API
 * @param apiUrl API base URL
 * @param email User email
 * @param password User password
 */
export async function loginViaApi(apiUrl: string, email: string, password: string) {
  const response = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(`Failed to login: ${response.statusText}`);
  }

  return await response.json();
}

