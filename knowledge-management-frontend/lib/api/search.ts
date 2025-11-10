/**
 * Serviço de API para busca e indexação de conteúdo
 * @module lib/api/search
 */

import api from './base';
import { handleApiError } from '../axios';

export interface SearchParams {
  q: string;
  type?: string;
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  id: string;
  entityType: string;
  entityId: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SearchResponse {
  items: SearchResult[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export interface IndexContentRequest {
  entityType: string;
  entityId: string;
  title: string;
  content: string;
  tags?: string[];
}

export const searchService = {
  /**
   * Realiza busca de conteúdo
   */
  async search(params: SearchParams): Promise<SearchResponse> {
    try {
      const response = await api.get<SearchResponse>('/search', { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Indexa conteúdo para busca
   */
  async index(data: IndexContentRequest): Promise<void> {
    try {
      await api.post('/search/index', data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
