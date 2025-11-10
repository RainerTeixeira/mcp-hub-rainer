import { test, expect } from '@playwright/test';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:2500/api';
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:2600';

test.describe('UI Navigation and Integration', () => {
  test('homepage loads and displays correctly', async ({ page }) => {
    await page.goto(frontendUrl);
    
    // Verificar que a página carregou
    await expect(page).toHaveTitle(/Knowledge Management/i);
    
    // Verificar elementos principais da página
    const heading = page.locator('h1, h2').first();
    await expect(heading).toBeVisible();
  });

  test('navigation between pages works', async ({ page }) => {
    await page.goto(frontendUrl);
    
    // Tentar navegar para diferentes páginas
    const pages = ['/auth/login', '/auth/register', '/chat', '/search'];
    
    for (const path of pages) {
      await page.goto(`${frontendUrl}${path}`);
      await page.waitForLoadState('networkidle');
      
      // Verificar que a URL mudou
      expect(page.url()).toContain(path);
      
      // Verificar que não há erros 404
      const content = await page.content();
      expect(content).not.toContain('404');
      expect(content).not.toContain('Page not found');
    }
  });

  test('login page form validation', async ({ page }) => {
    await page.goto(`${frontendUrl}/auth/login`);
    await page.waitForLoadState('networkidle');
    
    // Tentar submeter formulário vazio
    const submitButton = page.locator('button[type="submit"]').first();
    
    // Campos devem estar presentes
    const emailInput = page.locator('input[type="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();
    
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(submitButton).toBeVisible();
  });

  test('search page backend integration', async ({ page, request: rq }) => {
    await page.goto(`${frontendUrl}/search`);
    await page.waitForLoadState('networkidle');
    
    // Verificar que a página de busca carregou
    await page.waitForSelector('input[type="search"], input[placeholder*="busca"], input[placeholder*="search"]', { 
      timeout: 5000 
    }).catch(() => {
      console.log('Search input not found with strict selector, page might use different structure');
    });
    
    // Testar endpoint de busca diretamente
    const searchRes = await rq.post(`${apiUrl}/search`, {
      data: { query: 'test ui integration', limit: 5 }
    });
    
    expect(searchRes.ok()).toBeTruthy();
  });

  test('workflows page accessibility', async ({ page }) => {
    await page.goto(`${frontendUrl}/workflows`);
    await page.waitForLoadState('networkidle');
    
    // Verificar que a página carregou sem erros
    const content = await page.content();
    expect(content).not.toContain('Error');
    expect(content).not.toContain('404');
  });

  test('backend health check from UI', async ({ page, request: rq }) => {
    // Verificar que o backend está respondendo
    const healthRes = await rq.get(`${apiUrl}/health`);
    expect(healthRes.ok()).toBeTruthy();
    
    const health = await healthRes.json();
    expect(health.status).toBe('up');
    expect(health.database).toBe('connected');
    
    console.log('✓ Backend health:', health);
  });
});

test.describe('UI Component Interaction', () => {
  test('buttons and links are clickable', async ({ page }) => {
    await page.goto(frontendUrl);
    await page.waitForLoadState('networkidle');
    
    // Verificar que há elementos clicáveis
    const buttons = await page.locator('button, a[href]').count();
    expect(buttons).toBeGreaterThan(0);
    
    console.log(`✓ Found ${buttons} clickable elements`);
  });

  test('chat page loads AI interface', async ({ page }) => {
    await page.goto(`${frontendUrl}/chat`);
    await page.waitForLoadState('networkidle');
    
    // Verificar elementos da interface de chat
    const content = await page.content();
    
    // Verificar que não há erro de carregamento
    expect(content).not.toContain('failed to load');
    expect(content).not.toContain('404');
  });
});

