/**
 * Serviço de API para gerenciamento de workflows
 * @module lib/api/workflows
 */

import api from './base';
import { handleApiError } from '../axios';

export type WorkflowType =
  | 'APPROVAL'
  | 'NOTIFICATION'
  | 'PROCESS'
  | 'SCHEDULED'
  | 'MANUAL'
  | 'AUTOMATED'
  | 'INTEGRATION';
export type WorkflowStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'
  | 'ARCHIVED';

export interface WorkflowStep {
  name: string;
  type: string;
  order: number;
  config?: Record<string, any>;
  status?: WorkflowStatus;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  type: WorkflowType;
  status: WorkflowStatus;
  priority: number;
  config?: Record<string, any>;
  metadata?: Record<string, any>;
  startedAt?: string;
  completedAt?: string;
  scheduledFor?: string;
  error?: string;
  steps: WorkflowStep[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateWorkflowRequest {
  name: string;
  description?: string;
  type: WorkflowType;
  config?: Record<string, any>;
  steps: Omit<WorkflowStep, 'status'>[];
}

export interface UpdateWorkflowRequest {
  name?: string;
  description?: string;
  type?: WorkflowType;
  status?: WorkflowStatus;
  priority?: number;
  config?: Record<string, any>;
  metadata?: Record<string, any>;
  scheduledFor?: string;
  steps?: WorkflowStep[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export const workflowService = {
  /**
   * Lista workflows com paginação e filtros
   */
  async list(params?: {
    limit?: number;
    offset?: number;
    status?: WorkflowStatus;
    type?: WorkflowType;
  }): Promise<PaginatedResponse<Workflow>> {
    try {
      const response = await api.get<PaginatedResponse<Workflow>>('/workflows', { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Obtém um workflow por ID
   */
  async get(id: string): Promise<Workflow> {
    try {
      const response = await api.get<Workflow>(`/workflows/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Cria um novo workflow
   */
  async create(data: CreateWorkflowRequest): Promise<Workflow> {
    try {
      const response = await api.post<Workflow>('/workflows', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Atualiza um workflow existente
   */
  async update(id: string, data: UpdateWorkflowRequest): Promise<Workflow> {
    try {
      const response = await api.patch<Workflow>(`/workflows/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Remove um workflow
   */
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/workflows/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
