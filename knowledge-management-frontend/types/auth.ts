/**
 * Tipos relacionados à autenticação
 */

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'USER' | 'ADMIN';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string; // Nome completo
  username?: string; // Nome de usuário único
  fullName?: string; // Nome completo (alternativa)
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
