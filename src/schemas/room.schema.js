// src/schemas/room.schema.js
// Schema Zod para salas de chat

import { z } from 'zod';

export const createRoomSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'El nombre de la sala es obligatorio' })
      .min(2, 'El nombre debe tener al menos 2 caracteres')
      .max(50, 'El nombre no puede superar 50 caracteres')
      .trim(),
    description: z
      .string()
      .max(200, 'La descripción no puede superar 200 caracteres')
      .trim()
      .optional(),
  }),
});

export const paginationSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1))
      .pipe(z.number().int().min(1, 'La página debe ser mayor a 0')),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 50))
      .pipe(z.number().int().min(1).max(100, 'El límite máximo es 100')),
  }),
});
