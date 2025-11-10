/**
 * Schemas de validação Zod para workflows
 * @module lib/validations/workflows
 */

import { z } from 'zod';

const workflowTypeSchema = z.enum([
  'APPROVAL',
  'NOTIFICATION',
  'PROCESS',
  'SCHEDULED',
  'MANUAL',
  'AUTOMATED',
  'INTEGRATION',
]);

const workflowStatusSchema = z.enum([
  'DRAFT',
  'PENDING',
  'IN_PROGRESS',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
  'ARCHIVED',
]);

/**
 * Schema para validação de step de workflow
 */
export const workflowStepSchema = z.object({
  name: z.string().min(1, 'Nome do step é obrigatório'),
  type: z.string().min(1, 'Tipo do step é obrigatório'),
  order: z.number().int().min(0, 'Ordem deve ser um número inteiro positivo'),
  config: z.record(z.any()).optional(),
  status: workflowStatusSchema.optional(),
});

/**
 * Schema para validação de criação de workflow
 */
export const createWorkflowSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(200, 'Nome deve ter no máximo 200 caracteres'),
  description: z
    .string()
    .max(1000, 'Descrição deve ter no máximo 1000 caracteres')
    .optional(),
  type: workflowTypeSchema,
  config: z.record(z.any()).optional(),
  steps: z
    .array(workflowStepSchema.omit({ status: true }))
    .min(1, 'Workflow deve ter pelo menos um step'),
});

export type CreateWorkflowFormData = z.infer<typeof createWorkflowSchema>;

/**
 * Schema para validação de atualização de workflow
 */
export const updateWorkflowSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(200, 'Nome deve ter no máximo 200 caracteres')
    .optional(),
  description: z
    .string()
    .max(1000, 'Descrição deve ter no máximo 1000 caracteres')
    .optional(),
  type: workflowTypeSchema.optional(),
  status: workflowStatusSchema.optional(),
  priority: z.number().int().min(0).max(10).optional(),
  config: z.record(z.any()).optional(),
  metadata: z.record(z.any()).optional(),
  scheduledFor: z.string().datetime().optional(),
  steps: z.array(workflowStepSchema).optional(),
});

export type UpdateWorkflowFormData = z.infer<typeof updateWorkflowSchema>;

