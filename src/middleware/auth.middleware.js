// src/middleware/auth.middleware.js
// Protección de rutas HTTP con JWT

import { verifyToken, extractTokenFromHeader } from '../utils/jwt.js';
import User from '../models/user.model.js';

export const authMiddleware = async (req, res, next) => {
  const token = extractTokenFromHeader(req.headers.authorization);

  if (!token) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};
