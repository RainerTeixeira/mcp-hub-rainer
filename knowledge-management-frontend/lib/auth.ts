/**
 * Utilitários de autenticação JWT
 * @module lib/auth
 */

import { api } from './axios';

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name?: string; // Nome completo (fullName)
  username?: string; // Nome de usuário único
  fullName?: string; // Nome completo (alternativa)
}

/**
 * Armazena tokens de autenticação no localStorage
 */
export const setAuthTokens = (tokens: AuthTokens): void => {
  localStorage.setItem('access_token', tokens.accessToken);
  localStorage.setItem('refresh_token', tokens.refreshToken);
};

/**
 * Remove tokens de autenticação do localStorage
 */
export const clearAuthTokens = (): void => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
};

/**
 * Obtém o token de acesso atual
 */
export const getAccessToken = (): string | null => {
  return localStorage.getItem('access_token');
};

/**
 * Verifica se o usuário está autenticado
 */
export const isAuthenticated = (): boolean => {
  return !!getAccessToken();
};

/**
 * Obtém os dados do usuário armazenados localmente
 */
export const getStoredUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr) as User;
  } catch {
    return null;
  }
};

/**
 * Armazena os dados do usuário localmente
 */
export const setStoredUser = (user: User): void => {
  localStorage.setItem('user', JSON.stringify(user));
};

/**
 * Realiza login e armazena tokens
 */
export const login = async (credentials: LoginCredentials): Promise<User> => {
  try {
    // Log para debug (apenas em desenvolvimento)
    if (process.env.NODE_ENV === 'development') {
      console.log('🔐 Tentando login com:', { email: credentials.email });
    }
    
    const { data } = await api.post<{
      accessToken: string;
      refreshToken: string;
      expiresIn: string;
      user: User;
    }>('/auth/login', credentials);

    if (process.env.NODE_ENV === 'development') {
      console.log('✅ Login bem-sucedido:', { email: data.user.email, role: data.user.role });
    }

    setAuthTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    
    setStoredUser(data.user);
    
    return data.user;
  } catch (error) {
    // Log detalhado do erro
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Erro no login:', error);
    }
    throw error;
  }
};

/**
 * Realiza registro de novo usuário
 */
export const register = async (registerData: RegisterData): Promise<User> => {
  const { data } = await api.post<{
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
    user: User;
  }>('/auth/register', registerData);

  setAuthTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  });
  
  setStoredUser(data.user);
  
  return data.user;
};

/**
 * Realiza logout e limpa tokens
 */
export const logout = async (): Promise<void> => {
  try {
    // Tenta fazer logout no servidor (se endpoint existir)
    if (typeof window !== 'undefined' && isAuthenticated()) {
      try {
        await api.post('/auth/logout');
      } catch (error) {
        // Ignora erros de logout no servidor (pode não existir)
        console.debug('Logout endpoint não disponível ou erro:', error);
      }
    }
  } finally {
    clearAuthTokens();
  }
};

/**
 * Busca dados do perfil do usuário autenticado
 */
export const getProfile = async (): Promise<User> => {
  const { data } = await api.get<User>('/auth/profile');
  setStoredUser(data);
  return data;
};

/**
 * Tipos para OAuth
 */
export type OAuthProvider = 'google' | 'github';

/**
 * Inicia o processo de autenticação OAuth
 * Redireciona para a URL de autorização do provedor
 */
export const startOAuthLogin = (provider: OAuthProvider): void => {
  // Extrair base URL da API (remover /api se presente)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
  const baseUrl = apiUrl.replace(/\/api$/, '');
  
  const redirectUri = typeof window !== 'undefined' 
    ? `${window.location.origin}/auth/oauth/callback?provider=${provider}`
    : `http://localhost:3000/auth/oauth/callback?provider=${provider}`;
  
  const oauthUrl = `${baseUrl}/api/auth/oauth/${provider}?redirect_uri=${encodeURIComponent(redirectUri)}`;
  
  if (typeof window !== 'undefined') {
    console.log(`🔐 Iniciando OAuth ${provider}:`, {
      apiUrl,
      baseUrl,
      redirectUri,
      oauthUrl,
    });
    window.location.href = oauthUrl;
  }
};

/**
 * Processa o callback OAuth e obtém os tokens
 */
export const handleOAuthCallback = async (code: string, provider: OAuthProvider): Promise<User> => {
  try {
    // Backend retorna: { success: true, data: { tokens: {...}, user: {...} } }
    const { data } = await api.post<{
      success: boolean;
      data: {
        tokens: {
          accessToken: string;
          refreshToken: string;
          idToken: string;
          tokenType: string;
          expiresIn: number;
        };
        user: {
          id: string;
          cognitoSub: string;
          fullName: string;
          email: string;
          avatar?: string;
          bio?: string;
          website?: string;
          socialLinks?: Record<string, string>;
          role: string;
          isActive: boolean;
          isBanned: boolean;
          postsCount: number;
          commentsCount: number;
        };
      };
    }>(`/auth/oauth/${provider}/callback`, { code });

    if (!data.success || !data.data) {
      throw new Error('Resposta inválida do servidor OAuth');
    }

    const { tokens, user: userData } = data.data;

    setAuthTokens({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
    
    // Converter userData para formato User
    const user: User = {
      id: userData.id,
      email: userData.email,
      name: userData.fullName || null,
      role: userData.role as 'USER' | 'ADMIN',
    };
    
    setStoredUser(user);
    
    return user;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error(`❌ Erro no callback OAuth ${provider}:`, error);
    }
    throw error;
  }
};
