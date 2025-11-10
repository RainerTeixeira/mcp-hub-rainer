/**
 * Schemas de validação Zod para usuários
 * @module lib/validations/users
 */

import { z } from 'zod';

/**
 * Schema para validação de atualização de usuário
 */
export const updateUserSchema = z.object({
  name: z
    .string()
    .min(2, 'Nome deve ter no mínimo 2 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .optional(),
  email: z
    .string()
    .email('Email inválido')
    .optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
});

export type UpdateUserFormData = z.infer<typeof updateUserSchema>;

