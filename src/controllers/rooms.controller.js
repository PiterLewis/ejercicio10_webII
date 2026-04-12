// src/controllers/rooms.controller.js
// Lógica de gestión de salas y mensajes

import Room from '../models/room.model.js';
import Message from '../models/message.model.js';
import { handleError } from '../utils/handleError.js';

export const listRooms = async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    res.json({ rooms });
  } catch (error) {
    handleError(res, error);
  }
};

export const createRoom = async (req, res) => {
  try {
    const { name, description } = req.body;

    const room = await Room.create({
      name,
      description,
      createdBy: req.user._id,
    });

    await room.populate('createdBy', 'username');

    res.status(201).json({ room });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Ya existe una sala con ese nombre' });
    }
    handleError(res, error);
  }
};

export const getRoomMessages = async (req, res) => {
  try {
    const { id } = req.params;
    // page y limit ya vienen validados y convertidos a número por paginationSchema
    const { page, limit } = req.query;
    const skip = (page - 1) * limit;

    const room = await Room.findById(id);
    if (!room) {
      return res.status(404).json({ error: 'Sala no encontrada' });
    }

    const [messages, total] = await Promise.all([
      Message.find({ room: id })
        .populate('user', 'username')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments({ room: id }),
    ]);

    res.json({
      messages: messages.reverse(),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    handleError(res, error);
  }
};
