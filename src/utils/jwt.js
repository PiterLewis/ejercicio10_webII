// src/utils/jwt.js
// Utilidades para generación y verificación de JWT

import jwt from 'jsonwebtoken';

const getSecret = () => process.env.JWT_SECRET || 'fallback-secret-dev-only';
const getExpiry = () => process.env.JWT_EXPIRES_IN || '24h';

export const signToken = (payload) => {
  return jwt.sign(payload, getSecret(), { expiresIn: getExpiry() });
};

export const verifyToken = (token) => {
  return jwt.verify(token, getSecret());
};

export const extractTokenFromHeader = (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1];
};
