// src/socket/index.js
// Configuración de Socket.IO y middleware de autenticación JWT

import { Server } from 'socket.io';
import { verifyToken } from '../utils/jwt.js';
import { registerChatHandlers } from './handlers/chat.handler.js';
import { registerRoomHandlers } from './handlers/room.handler.js';

export const configureSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      methods: ['GET', 'POST'],
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Middleware de autenticación JWT en WebSocket
  io.use((socket, next) => {
    const rawToken = socket.handshake.auth?.token;

    if (!rawToken) {
      return next(new Error('Token no proporcionado'));
    }

    // Aceptar formato "Bearer <token>" o token directo
    const token = rawToken.startsWith('Bearer ')
      ? rawToken.split(' ')[1]
      : rawToken;

    try {
      const decoded = verifyToken(token);
      socket.user = decoded;
      next();
    } catch {
      next(new Error('Token inválido o expirado'));
    }
  });

  // Conexión de cliente autenticado
  io.on('connection', (socket) => {
    console.log(`[socket] ${socket.user.username} conectado (${socket.id})`);

    registerChatHandlers(io, socket);
    registerRoomHandlers(io, socket);

    socket.on('error', (error) => {
      console.error('[socket] Error en socket:', error.message);
    });
  });

  return io;
};
