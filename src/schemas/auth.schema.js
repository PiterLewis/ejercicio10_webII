// src/schemas/auth.schema.js
// Schemas Zod para autenticación

import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    username: z
      .string({ required_error: 'El nombre de usuario es obligatorio' })
      .min(3, 'El nombre de usuario debe tener al menos 3 caracteres')
      .max(30, 'El nombre de usuario no puede superar 30 caracteres')
      .trim(),
    email: z
      .string({ required_error: 'El email es obligatorio' })
      .email('El email no tiene un formato válido')
      .toLowerCase(),
    password: z
      .string({ required_error: 'La contraseña es obligatoria' })
      .min(6, 'La contraseña debe tener al menos 6 caracteres'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'El email es obligatorio' })
      .email('El email no tiene un formato válido'),
    password: z
      .string({ required_error: 'La contraseña es obligatoria' })
      .min(1, 'La contraseña es obligatoria'),
  }),
});
