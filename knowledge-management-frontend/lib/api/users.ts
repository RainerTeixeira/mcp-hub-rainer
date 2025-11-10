/**
 * Serviço de API para gerenciamento de usuários
 * @module lib/api/users
 */

import api from './base';
import { handleApiError } from '../axios';

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role?: 'USER' | 'ADMIN';
}

export interface PaginatedUsersResponse {
  items: User[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export const usersService = {
  /**
   * Lista todos os usuários com paginação
   */
  async list(params?: {
    limit?: number;
    offset?: number;
    role?: 'USER' | 'ADMIN';
  }): Promise<PaginatedUsersResponse> {
    try {
      const response = await api.get<PaginatedUsersResponse>('/users', { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Obtém dados do usuário atual
   */
  async me(): Promise<User> {
    try {
      const response = await api.get<User>('/users/me');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Obtém perfil completo do usuário autenticado
   */
  async getProfile(): Promise<User> {
    try {
      const response = await api.get<User>('/users/profile');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Busca usuário por ID
   */
  async getById(id: string): Promise<User> {
    try {
      const response = await api.get<User>(`/users/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Atualiza dados de um usuário
   */
  async update(id: string, data: UpdateUserRequest): Promise<User> {
    try {
      const response = await api.patch<User>(`/users/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Remove um usuário
   */
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/users/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

