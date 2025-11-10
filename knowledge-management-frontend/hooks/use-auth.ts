/**
 * Hook customizado para gerenciamento de autenticação
 * 
 * @module hooks/use-auth
 * @description Fornece funcionalidades completas de autenticação JWT incluindo
 * login, registro, logout e gerenciamento de estado do usuário
 * 
 * @example
 * ```tsx
 * function LoginPage() {
 *   const { login, isLoading, error } = useAuth();
 *   
 *   const handleLogin = async (email: string, password: string) => {
 *     await login({ email, password });
 *   };
 *   
 *   return <LoginForm onSubmit={handleLogin} loading={isLoading} />;
 * }
 * ```
 */

'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import * as authLib from '@/lib/auth';
import type { LoginCredentials, RegisterData, User } from '@/lib/auth';

/**
 * Retorno do hook useAuth
 */
export interface UseAuthReturn {
  /** Usuário autenticado atual ou null se não autenticado */
  user: User | null;
  /** Indica se está carregando dados do usuário */
  isLoading: boolean;
  /** Indica se o usuário está autenticado */
  isAuthenticated: boolean;
  /** Função para realizar login */
  login: (credentials: LoginCredentials) => Promise<void>;
  /** Função para realizar registro */
  register: (data: RegisterData) => Promise<void>;
  /** Função para realizar logout */
  logout: () => Promise<void>;
  /** Função para iniciar login OAuth */
  loginWithOAuth: (provider: 'google' | 'github') => void;
  /** Estado de loading das operações de autenticação */
  isAuthLoading: boolean;
  /** Erro das operações de autenticação */
  authError: Error | null;
}

/**
 * Hook para gerenciamento de autenticação
 * 
 * @returns {UseAuthReturn} Objeto contendo estado e funções de autenticação
 */
export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Query para buscar perfil do usuário
  const {
    data: user = null,
    isLoading,
  } = useQuery({
    queryKey: ['auth', 'profile'],
    queryFn: async () => {
      if (!authLib.isAuthenticated()) {
        return null;
      }
      try {
        return await authLib.getProfile();
      } catch (error) {
        // Ignora erros de abort (cancelamento de requisição)
        // Pode ser AbortError do fetch ou ERR_CANCELED do Axios
        if (error instanceof Error) {
          const isAbortError = 
            error.name === 'AbortError' || 
            error.message?.includes('aborted') ||
            error.message?.includes('canceled') ||
            (error as any)?.code === 'ERR_CANCELED';
          
          if (isAbortError) {
            return null;
          }
        }
        // Para outros erros, retorna null silenciosamente
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutos
    // Não retenta requisições canceladas
    retryOnMount: false,
    refetchOnWindowFocus: false,
  });

  // Mutation para login
  const loginMutation = useMutation({
    mutationFn: authLib.login,
    onSuccess: (user) => {
      queryClient.setQueryData(['auth', 'profile'], user);
      router.push('/dashboard');
    },
  });

  // Mutation para registro
  const registerMutation = useMutation({
    mutationFn: authLib.register,
    onSuccess: (user) => {
      queryClient.setQueryData(['auth', 'profile'], user);
      router.push('/dashboard');
    },
  });

  // Mutation para logout
  const logoutMutation = useMutation({
    mutationFn: authLib.logout,
    onSuccess: () => {
      queryClient.setQueryData(['auth', 'profile'], null);
      queryClient.clear();
      router.push('/auth/login');
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login: async (credentials) => {
      await loginMutation.mutateAsync(credentials);
    },
    register: async (data) => {
      await registerMutation.mutateAsync(data);
    },
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
    loginWithOAuth: (provider) => {
      authLib.startOAuthLogin(provider);
    },
    isAuthLoading:
      loginMutation.isPending ||
      registerMutation.isPending ||
      logoutMutation.isPending,
    authError:
      loginMutation.error ||
      registerMutation.error ||
      logoutMutation.error ||
      null,
  };
}
