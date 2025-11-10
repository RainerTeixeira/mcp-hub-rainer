/**
 * Configuração global do Axios com interceptors para autenticação JWT
 * @module lib/axios
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// URL da API: usa NEXT_PUBLIC_API_URL se disponível (configurado no .env)
// Para desenvolvimento local: http://localhost:5000/api
// Para Docker: http://localhost:5000/api (browser) ou http://backend:5000/api (SSR)
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Instância configurada do Axios para comunicação com o backend
 */
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

/**
 * Interceptor de requisição - adiciona token JWT automaticamente
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Log para debug (apenas em desenvolvimento)
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      console.log('📤 Requisição:');
      console.log('  Method:', config.method?.toUpperCase());
      console.log('  URL:', config.url);
      console.log('  Base URL:', config.baseURL);
      console.log('  Full URL:', `${config.baseURL}${config.url}`);
      console.log('  Headers:', config.headers);
      console.log('  Data (body):', config.data);
      console.log('  Data type:', typeof config.data);
      console.log('  Data JSON:', JSON.stringify(config.data));
    }
    
    // Só adiciona token no browser (client-side)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

/**
 * Interceptor de resposta - trata erros 401 (não autorizado) e refresh token
 */
api.interceptors.response.use(
  (response) => {
    // Log de sucesso (apenas em desenvolvimento)
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      console.log('✅ Resposta:', {
        status: response.status,
        statusText: response.statusText,
        url: response.config.url,
        data: response.data
      });
    }
    return response;
  },
  async (error: AxiosError) => {
    // Ignora erros de abort (cancelamento de requisição)
    // Isso acontece quando React Query cancela requisições automaticamente
    if (error.code === 'ERR_CANCELED' || error.message?.includes('aborted') || error.message?.includes('AbortError')) {
      // Silenciosamente rejeita a promise sem logar o erro
      return Promise.reject(error);
    }

    // Log detalhado do erro (apenas se não for um abort)
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      console.error('❌ Erro na requisição:');
      console.error('  Status:', error.response?.status);
      console.error('  Status Text:', error.response?.statusText);
      console.error('  URL:', error.config?.url);
      console.error('  Request Data:', error.config?.data);
      console.error('  Response Data:', error.response?.data);
      console.error('  Message:', error.message);
      console.error('  Code:', error.code);
      console.error('  Full Error:', error);
    }
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Se erro 401 e ainda não tentou refresh
    if (error.response?.status === 401 && !originalRequest._retry && originalRequest) {
      originalRequest._retry = true;

      try {
        // Só funciona no browser (client-side)
        if (typeof window === 'undefined') {
          return Promise.reject(error);
        }

        const refreshToken = localStorage.getItem('refresh_token');
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Tenta renovar o token (sem usar o interceptor para evitar loop)
        const { data } = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });

        // Atualiza tokens no localStorage
        localStorage.setItem('access_token', data.accessToken);
        if (data.refreshToken) {
          localStorage.setItem('refresh_token', data.refreshToken);
        }

        // Atualiza o header da requisição original
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        }

        // Refaz a requisição original
        return api(originalRequest);
      } catch (refreshError) {
        // Se falhar o refresh, limpa tokens e redireciona para login
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
          
          // Evita redirect duplo
          if (window.location.pathname !== '/auth/login') {
            window.location.href = '/auth/login';
          }
        }
        
        return Promise.reject(refreshError);
      }
    }

    // Tratamento de outros erros HTTP
    if (error.response) {
      const status = error.response.status;
      
      // 429 - Rate limit
      if (status === 429) {
        console.warn('Rate limit excedido. Aguarde antes de tentar novamente.');
      }
      
      // 403 - Forbidden
      if (status === 403) {
        console.warn('Acesso negado. Você não tem permissão para esta operação.');
      }
      
      // 500+ - Server errors
      if (status >= 500) {
        console.error('Erro interno do servidor. Tente novamente mais tarde.');
      }
    } else if (error.request) {
      // Requisição feita mas sem resposta (network error, timeout)
      console.error('Erro de conexão. Verifique sua internet e tente novamente.');
    }

    return Promise.reject(error);
  }
);

/**
 * Helper para lidar com erros da API
 */
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    // Ignora erros de cancelamento/abort (não devem ser mostrados ao usuário)
    if (error.code === 'ERR_CANCELED' || error.message?.includes('aborted') || error.message?.includes('AbortError')) {
      return '';
    }

    // Se houver resposta do servidor
    if (error.response?.data) {
      const data = error.response.data;
      // Tenta diferentes formatos de mensagem de erro
      if (typeof data === 'string') {
        return data;
      }
      if (data.message) {
        // Se message for um array, junta as mensagens
        if (Array.isArray(data.message)) {
          return data.message.join(', ');
        }
        return data.message;
      }
      if (data.error?.message) {
        return data.error.message;
      }
    }
    
    // Erros de rede ou timeout
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return 'Tempo limite excedido. Verifique sua conexão e tente novamente.';
    }
    
    if (error.code === 'ERR_NETWORK') {
      return 'Erro de conexão com o servidor. Verifique se o backend está rodando.';
    }
    
    return error.message || 'Erro desconhecido';
  }
  
  if (error instanceof Error) {
    // Ignora erros de abort
    if (error.name === 'AbortError' || error.message?.includes('aborted')) {
      return '';
    }
    return error.message;
  }
  
  return 'Erro desconhecido';
};
