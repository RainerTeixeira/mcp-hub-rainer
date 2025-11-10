/**
 * Serviço de API para autenticação
 * @module lib/api/auth
 */

import api from './base';
import { handleApiError } from '../axios';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData extends LoginData {
  name?: string; // Nome completo
  username?: string; // Nome de usuário único
  fullName?: string; // Nome completo (alternativa)
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
  };
}

export const authService = {
  /**
   * Realiza login e retorna tokens de autenticação
   */
  async login(data: LoginData): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/login', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Registra um novo usuário
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/register', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Renova o token de acesso usando refresh token
   */
  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/refresh', { refreshToken });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Obtém perfil do usuário autenticado
   */
  async getProfile(): Promise<AuthResponse['user']> {
    try {
      const response = await api.get<AuthResponse['user']>('/auth/profile');
      return response.data;
    } catch (error) {
      // Ignora erros de abort (cancelamento de requisição)
      if (error instanceof Error && (error.name === 'AbortError' || error.message?.includes('aborted'))) {
        throw error; // Re-lança o erro original para ser tratado pelo React Query
      }
      const errorMessage = handleApiError(error);
      // Se a mensagem de erro estiver vazia (erro de abort tratado), re-lança o erro original
      if (!errorMessage) {
        throw error;
      }
      throw new Error(errorMessage);
    }
  },
};
