/**
 * Serviço de API para análise de código e métricas de IA
 * @module lib/api/ai
 */

import api from './base';
import { handleApiError } from '../axios';

export interface AnalyzeCodeRequest {
  code: string;
  language: string;
}

export interface MetricResponse {
  id: string;
  name: string;
  value: number;
  type: string;
  description?: string;
  createdAt: string;
}

export interface AnalyzeCodeResponse {
  id: string;
  metrics: MetricResponse[];
  suggestions: string[];
  createdAt: string;
}

export interface AiSession {
  id: string;
  userId: string;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'FAILED';
  config?: Record<string, any>;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAiSessionRequest {
  name: string;
  description?: string;
  model: string; // Obrigatório pelo schema
  provider: 'OPENAI' | 'ANTHROPIC' | 'GOOGLE' | 'AZURE' | 'AWS' | 'CUSTOM'; // Obrigatório pelo schema
  config?: Record<string, any>;
}

export interface UpdateAiSessionRequest {
  name?: string;
  description?: string;
  status?: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'FAILED';
  config?: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface PaginatedAiSessionsResponse {
  items: AiSession[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export const aiService = {
  /**
   * Analisa código e retorna métricas
   */
  async analyzeCode(data: AnalyzeCodeRequest): Promise<AnalyzeCodeResponse> {
    try {
      const response = await api.post<AnalyzeCodeResponse>('/ai/analyze', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Obtém métricas de IA
   */
  async getMetrics(): Promise<{ metrics: MetricResponse[] }> {
    try {
      const response = await api.get<{ metrics: MetricResponse[] }>('/ai/metrics');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Lista sessões de IA do usuário
   */
  async listSessions(params?: {
    limit?: number;
    offset?: number;
    status?: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'FAILED';
  }): Promise<PaginatedAiSessionsResponse> {
    try {
      const response = await api.get<PaginatedAiSessionsResponse>('/ai/sessions', { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Obtém uma sessão de IA por ID
   */
  async getSession(id: string): Promise<AiSession> {
    try {
      const response = await api.get<AiSession>(`/ai/sessions/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Cria uma nova sessão de IA
   */
  async createSession(data: CreateAiSessionRequest): Promise<AiSession> {
    try {
      const response = await api.post<AiSession>('/ai/sessions', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Atualiza uma sessão de IA
   */
  async updateSession(id: string, data: UpdateAiSessionRequest): Promise<AiSession> {
    try {
      const response = await api.patch<AiSession>(`/ai/sessions/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Remove uma sessão de IA
   */
  async deleteSession(id: string): Promise<void> {
    try {
      await api.delete(`/ai/sessions/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
