'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  type: string;
  status: string;
  priority: number;
  config?: any;
  metadata?: any;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  steps?: WorkflowStep[];
}

export interface WorkflowStep {
  id: string;
  name: string;
  description?: string;
  type: string;
  order: number;
  status: string;
  config?: any;
  metadata?: any;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  workflowId: string;
}

export function useWorkflows() {
  return useQuery({
    queryKey: ['workflows'],
    queryFn: async () => {
      const res = await apiClient.get('/workflows');
      return res.data as Workflow[];
    },
  });
}

export function useWorkflow(id: string) {
  return useQuery({
    queryKey: ['workflows', id],
    queryFn: async () => {
      const res = await apiClient.get(`/workflows/${id}`);
      return res.data as Workflow;
    },
    enabled: !!id,
  });
}

export function useCreateWorkflow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<Workflow>) => {
      const res = await apiClient.post('/workflows', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
    },
  });
}

export function useUpdateWorkflow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Workflow> }) => {
      const res = await apiClient.patch(`/workflows/${id}`, data);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      queryClient.invalidateQueries({ queryKey: ['workflows', variables.id] });
    },
  });
}

export function useDeleteWorkflow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.delete(`/workflows/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
    },
  });
}


