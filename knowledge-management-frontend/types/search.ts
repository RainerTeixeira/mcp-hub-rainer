/**
 * Tipos relacionados à busca
 */

export interface SearchRequest {
  query: string;
  provider?: string;
  limit?: number;
  offset?: number;
  safeSearch?: boolean;
}

export interface SearchResult {
  id: string;
  title: string;
  url: string;
  snippet?: string;
  provider: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface SearchProvider {
  name: string;
  enabled: boolean;
  type: 'api' | 'scraper';
}
