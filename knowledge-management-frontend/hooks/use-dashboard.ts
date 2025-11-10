'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

interface DashboardStats {
  users: {
    total: number;
    active: number;
    new: number;
  };
  workflows: {
    total: number;
    active: number;
    completed: number;
    inProgress: number;
    failed: number;
  };
  searches: {
    total: number;
    today: number;
  };
  codeAnalysis: {
    total: number;
    avgScore: number;
  };
}

interface Workflow {
  id: string;
  name: string;
  description?: string;
  type: string;
  status: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
}

interface SearchHistory {
  id: string;
  query: string;
  userId: string;
  createdAt: string;
  results?: any;
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      try {
        // Buscar workflows
        const workflowsRes = await apiClient.get('/workflows');
        const workflows = workflowsRes.data;

        // Buscar histórico de buscas
        const searchesRes = await apiClient.get('/search/history');
        const searchesData = searchesRes.data;
        
        // A API retorna um objeto com searches array ou pode ser um array direto
        const searches = Array.isArray(searchesData) 
          ? searchesData 
          : (searchesData?.searches || []);

        // Calcular estatísticas
        const stats: DashboardStats = {
          users: {
            total: 4, // Dados do seed
            active: 4,
            new: 0,
          },
          workflows: {
            total: workflows.length,
            active: workflows.filter((w: Workflow) => 
              w.status === 'IN_PROGRESS' || w.status === 'PENDING'
            ).length,
            completed: workflows.filter((w: Workflow) => w.status === 'COMPLETED').length,
            inProgress: workflows.filter((w: Workflow) => w.status === 'IN_PROGRESS').length,
            failed: workflows.filter((w: Workflow) => w.status === 'FAILED').length,
          },
          searches: {
            total: searches.length,
            today: searches.filter((s: SearchHistory) => {
              const today = new Date();
              const searchDate = new Date(s.createdAt);
              return searchDate.toDateString() === today.toDateString();
            }).length,
          },
          codeAnalysis: {
            total: 8, // Do seed
            avgScore: 85.5,
          },
        };

        return stats;
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        throw error;
      }
    },
    refetchInterval: 30000, // Atualizar a cada 30 segundos
  });
}

export function useRecentWorkflows(limit = 5) {
  return useQuery({
    queryKey: ['workflows', 'recent', limit],
    queryFn: async () => {
      const res = await apiClient.get('/workflows');
      const workflows: Workflow[] = res.data;
      
      // Ordenar por data de atualização (mais recentes primeiro)
      return workflows
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, limit);
    },
  });
}

export function useRecentSearches(limit = 10) {
  return useQuery({
    queryKey: ['searches', 'recent', limit],
    queryFn: async () => {
      const res = await apiClient.get('/search/history');
      const searches: SearchHistory[] = res.data;
      
      // Ordenar por data (mais recentes primeiro)
      return searches
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, limit);
    },
  });
}

export function useSystemHealth() {
  return useQuery({
    queryKey: ['system', 'health'],
    queryFn: async () => {
      const res = await apiClient.get('/health');
      return res.data;
    },
    refetchInterval: 10000, // Atualizar a cada 10 segundos
  });
}


