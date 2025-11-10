/**
 * @fileoverview Test configuration for frontend tests
 * @description Central configuration for test URLs, timeouts, and other test settings
 */

export const testConfig = {
  // API Configuration
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:2500/api',
    backendUrl: process.env.BACKEND_URL || 'http://localhost:2500/api',
    timeout: 10000,
  },

  // Frontend Configuration
  frontend: {
    baseUrl: process.env.FRONTEND_URL || 'http://localhost:2600',
    e2eBaseUrl: process.env.E2E_BASE_URL || 'http://localhost:2600',
  },

  // Test User Configuration
  testUser: {
    defaultPassword: 'Password123',
    adminEmail: 'admin@test.com',
    adminPassword: 'Admin123',
  },

  // Timeout Configuration
  timeouts: {
    short: 5000,
    medium: 10000,
    long: 30000,
    navigation: 15000,
  },

  // Retry Configuration
  retries: {
    default: 0,
    flaky: 2,
  },

  // Performance Thresholds
  performance: {
    pageLoad: 5000,
    apiResponse: 2000,
    healthCheck: 1500,
  },
};

export default testConfig;

