import { registerAs } from '@nestjs/config';

const searchConfig = {
  providers: [
    {
      name: 'duckduckgo',
      enabled: true,
      type: 'scraper',
      endpoint: 'https://html.duckduckgo.com/html/',
      rateLimit: 30,
      rateLimitInterval: '1m',
      timeout: 15000,
      retryAttempts: 3,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    },
  ],
  defaultProvider: 'duckduckgo',
  timeout: 20000,
  maxResults: 20,
  safeSearch: true,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
};

export default registerAs('search', () => searchConfig);

export { searchConfig };
