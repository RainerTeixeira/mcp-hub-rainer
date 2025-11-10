/**
 * Schemas de validação Zod para IA
 * @module lib/validations/ai
 */

import { z } from 'zod';

/**
 * Schema para validação de análise de código
 */
export const analyzeCodeSchema = z.object({
  code: z
    .string()
    .min(1, 'Código é obrigatório')
    .max(100000, 'Código muito grande (máximo 100.000 caracteres)'),
  language: z
    .string()
    .min(1, 'Linguagem é obrigatória')
    .max(50, 'Nome da linguagem deve ter no máximo 50 caracteres'),
});

export type AnalyzeCodeFormData = z.infer<typeof analyzeCodeSchema>;

/**
 * Schema para validação de criação de sessão de IA
 */
export const createAiSessionSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(200, 'Nome deve ter no máximo 200 caracteres'),
  description: z
    .string()
    .max(1000, 'Descrição deve ter no máximo 1000 caracteres')
    .optional(),
  config: z.record(z.any()).optional(),
});

export type CreateAiSessionFormData = z.infer<typeof createAiSessionSchema>;

/**
 * Schema para validação de atualização de sessão de IA
 */
export const updateAiSessionSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(200, 'Nome deve ter no máximo 200 caracteres')
    .optional(),
  description: z
    .string()
    .max(1000, 'Descrição deve ter no máximo 1000 caracteres')
    .optional(),
  status: z.enum(['ACTIVE', 'PAUSED', 'COMPLETED', 'FAILED']).optional(),
  config: z.record(z.any()).optional(),
  metadata: z.record(z.any()).optional(),
});

export type UpdateAiSessionFormData = z.infer<typeof updateAiSessionSchema>;

