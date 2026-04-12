// src/socket/handlers/room.handler.js
// Manejador de eventos de salas: unirse, salir, presencia

import Room from '../../models/room.model.js';
import Message from '../../models/message.model.js';

// Mapa de usuarios online: userId -> { socketId, username }
const onlineUsers = new Map();

export const registerRoomHandlers = (io, socket) => {
  const { id: userId, username } = socket.user;

  // Marcar usuario como online
  onlineUsers.set(userId, { socketId: socket.id, username });
  io.emit('user:online', { userId, username });

  // Unirse a una sala
  const joinRoom = async (data, callback) => {
    const { roomId } = data;

    if (!roomId) {
      return callback?.({ success: false, error: 'roomId es obligatorio' });
    }

    try {
      const room = await Room.findById(roomId).populate('createdBy', 'username');

      if (!room) {
        return callback?.({ success: false, error: 'Sala no encontrada' });
      }

      socket.join(roomId);

      // Obtener los últimos 20 mensajes como historial al entrar
      const history = await Message.find({ room: roomId })
        .populate('user', 'username')
        .sort({ createdAt: -1 })
        .limit(20);

      // Obtener lista de usuarios en la sala
      const socketsInRoom = await io.in(roomId).fetchSockets();
      const usersInRoom = socketsInRoom
        .map((s) => s.user)
        .filter(Boolean)
        .map((u) => ({ id: u.id, username: u.username }));

      const roomPayload = {
        room: { id: room._id, name: room.name, description: room.description },
        users: usersInRoom,
        history: history.reverse().map((m) => ({
          id: m._id,
          user: { id: m.user._id, username: m.user.username },
          content: m.content,
          timestamp: m.createdAt,
        })),
      };

      // Emitir evento room:joined al cliente que se une (según spec)
      socket.emit('room:joined', roomPayload);

      // Notificar a los demás usuarios de la sala
      socket.to(roomId).emit('room:user-joined', {
        user: { id: userId, username },
        roomId,
      });

      // Acknowledgement para compatibilidad con clientes que usen callback
      callback?.({ success: true, ...roomPayload });
    } catch (error) {
      console.error('[room:join] Error:', error.message);
      callback?.({ success: false, error: 'Error al unirse a la sala' });
    }
  };

  // Salir de una sala
  const leaveRoom = (data, callback) => {
    const { roomId } = data;

    if (!roomId) return;

    socket.leave(roomId);

    socket.to(roomId).emit('room:user-left', {
      user: { id: userId, username },
      roomId,
    });

    callback?.({ success: true });
  };

  // Manejar desconexión
  const handleDisconnect = () => {
    onlineUsers.delete(userId);
    io.emit('user:offline', { userId, username });
    console.log(`[socket] ${username} desconectado`);
  };

  socket.on('room:join', joinRoom);
  socket.on('room:leave', leaveRoom);
  socket.on('disconnect', handleDisconnect);
};
