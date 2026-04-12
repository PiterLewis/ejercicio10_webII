// src/socket/handlers/chat.handler.js
// Manejador de eventos de mensajería en tiempo real

import Message from '../../models/message.model.js';
import Room from '../../models/room.model.js';

export const registerChatHandlers = (io, socket) => {
  // Enviar mensaje a una sala
  const sendMessage = async (data, callback) => {
    const { roomId, content } = data;

    if (!roomId || !content?.trim()) {
      return callback?.({ success: false, error: 'roomId y content son obligatorios' });
    }

    try {
      const room = await Room.findById(roomId);
      if (!room) {
        return callback?.({ success: false, error: 'Sala no encontrada' });
      }

      // Guardar mensaje en MongoDB
      const message = await Message.create({
        room: roomId,
        user: socket.user.id,
        content: content.trim(),
      });

      await message.populate('user', 'username');

      const payload = {
        id: message._id,
        user: { id: message.user._id, username: message.user.username },
        content: message.content,
        timestamp: message.createdAt,
        roomId,
      };

      // Emitir a todos en la sala
      io.to(roomId).emit('chat:message', payload);

      callback?.({ success: true, messageId: message._id });
    } catch (error) {
      console.error('[chat:message] Error:', error.message);
      callback?.({ success: false, error: 'Error al guardar el mensaje' });
    }
  };

  // Indicar que el usuario está escribiendo
  const typing = (data) => {
    const { roomId } = data;

    if (!roomId) return;

    socket.to(roomId).emit('chat:typing', {
      user: { id: socket.user.id, username: socket.user.username },
      roomId,
    });
  };

  // Registrar eventos
  socket.on('chat:message', sendMessage);
  socket.on('chat:typing', typing);
};
