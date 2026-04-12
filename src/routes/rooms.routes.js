// src/routes/rooms.routes.js
// Rutas de gestión de salas

import { Router } from 'express';
import { listRooms, createRoom, getRoomMessages } from '../controllers/rooms.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createRoomSchema, paginationSchema } from '../schemas/room.schema.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Rooms
 *   description: Gestión de salas de chat
 */

/**
 * @swagger
 * /api/rooms:
 *   get:
 *     summary: Listar todas las salas
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de salas
 */
router.get('/', authMiddleware, listRooms);

/**
 * @swagger
 * /api/rooms:
 *   post:
 *     summary: Crear una nueva sala
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 example: General
 *               description:
 *                 type: string
 *                 example: Sala de conversación general
 *     responses:
 *       201:
 *         description: Sala creada
 *       409:
 *         description: Ya existe una sala con ese nombre
 */
router.post('/', authMiddleware, validate(createRoomSchema), createRoom);

/**
 * @swagger
 * /api/rooms/{id}/messages:
 *   get:
 *     summary: Obtener historial de mensajes de una sala
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la sala
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Número de página (default 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Mensajes por página (max 100, default 50)
 *     responses:
 *       200:
 *         description: Historial de mensajes con paginación
 *       404:
 *         description: Sala no encontrada
 */
router.get('/:id/messages', authMiddleware, validate(paginationSchema), getRoomMessages);

export default router;
