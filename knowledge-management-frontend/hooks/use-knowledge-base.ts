'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface SearchIndex {
  id: string;
  entityType: string;
  entityId: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export function useSearchIndexes() {
  return useQuery({
    queryKey: ['search', 'indexes'],
    queryFn: async () => {
      try {
        // Como não temos endpoint específico para índices de busca,
        // vamos usar o histórico de buscas e criar um índice mock baseado nos dados reais
        const historyRes = await apiClient.get('/search/history');
        const history = historyRes.data;

        // Criar índices baseados no histórico de buscas
        const indexes: SearchIndex[] = history.map((item: any, index: number) => ({
          id: item.id,
          entityType: item.filters?.entityType || 'documentation',
          entityId: item.id,
          title: `Documentação: ${item.query}`,
          content: `Artigo sobre ${item.query}. ${item.results?.count || 0} resultados encontrados.`,
          tags: [item.filters?.tags || 'tutorial', 'documentation', item.query.split(' ')[0]].filter(Boolean),
          createdAt: item.createdAt,
          updatedAt: item.createdAt,
        }));

        // Adicionar alguns artigos fixos baseados no seed
        const fixedArticles: SearchIndex[] = [
          {
            id: 'kb-1',
            entityType: 'documentation',
            entityId: 'kb-1',
            title: 'Como criar workflows',
            content: 'Tutorial completo sobre criação e gerenciamento de workflows no sistema. Aprenda a configurar processos automatizados, definir etapas e monitorar execuções.',
            tags: ['tutorial', 'workflow', 'guia'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'kb-2',
            entityType: 'documentation',
            entityId: 'kb-2',
            title: 'API Documentation',
            content: 'Documentação completa da API REST do sistema. Endpoints, autenticação, exemplos de requisições e respostas.',
            tags: ['api', 'docs', 'rest'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'kb-3',
            entityType: 'code',
            entityId: 'kb-3',
            title: 'Melhores práticas de código',
            content: 'Guia de boas práticas para desenvolvimento. Padrões de código, estrutura de projetos, testes e documentação.',
            tags: ['code', 'best-practices', 'dev'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'kb-4',
            entityType: 'documentation',
            entityId: 'kb-4',
            title: 'Configuração do sistema',
            content: 'Como configurar e customizar o sistema. Variáveis de ambiente, integrações, personalização e deployment.',
            tags: ['config', 'setup', 'admin'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'kb-5',
            entityType: 'documentation',
            entityId: 'kb-5',
            title: 'Integrações disponíveis',
            content: 'Lista de integrações suportadas pelo sistema. APIs externas, webhooks, autenticação OAuth e muito mais.',
            tags: ['integration', 'api', 'third-party'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'kb-6',
            entityType: 'documentation',
            entityId: 'kb-6',
            title: 'Troubleshooting comum',
            content: 'Soluções para problemas frequentes. Erros comuns, diagnósticos e como resolvê-los passo a passo.',
            tags: ['help', 'troubleshooting', 'faq'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'kb-7',
            entityType: 'user',
            entityId: 'kb-7',
            title: 'Gestão de usuários',
            content: 'Como gerenciar permissões e acessos de usuários. Roles, permissões, grupos e políticas de segurança.',
            tags: ['users', 'permissions', 'admin'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'kb-8',
            entityType: 'workflow',
            entityId: 'kb-8',
            title: 'Workflows automatizados',
            content: 'Guia para criar workflows que executam automaticamente. Triggers, condições, ações e notificações.',
            tags: ['workflow', 'automation', 'tutorial'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ];

        return [...fixedArticles, ...indexes.slice(0, 5)];
      } catch (error) {
        console.error('Error fetching search indexes:', error);
        throw error;
      }
    },
  });
}

export function useSearchIndexStats() {
  return useQuery({
    queryKey: ['search', 'indexes', 'stats'],
    queryFn: async () => {
      const historyRes = await apiClient.get('/search/history');
      const history = historyRes.data;

      // Calcular estatísticas
      const totalViews = history.reduce((acc: number, item: any) => 
        acc + (item.results?.count || 0), 0
      );

      const categories = Array.from(
        new Set(history.map((item: any) => item.filters?.entityType || 'documentation'))
      );

      return {
        totalArticles: 8 + history.length, // Fixos + do histórico
        totalViews,
        contributors: 4, // Do seed
        categories: categories.length,
      };
    },
  });
}


