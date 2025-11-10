/**
 * Hook customizado para busca inteligente
 * 
 * @module hooks/use-search
 * @description Realiza buscas usando múltiplos provedores (DuckDuckGo, Searx, etc.)
 */

'use client';

import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import type { SearchRequest, SearchResult } from '@/types/search';

export interface UseSearchReturn {
  search: (query: string) => Promise<void>;
  results: SearchResult[];
  isLoading: boolean;
  error: Error | null;
}

export function useSearch(): UseSearchReturn {
  const searchMutation = useMutation({
    mutationFn: async (request: SearchRequest) => {
      const { data } = await api.get<SearchResult[]>('/search', {
        params: request,
      });
      return data;
    },
  });

  return {
    search: async (query) => {
      await searchMutation.mutateAsync({ query, limit: 20 });
    },
    results: searchMutation.data || [],
    isLoading: searchMutation.isPending,
    error: searchMutation.error,
  };
}
