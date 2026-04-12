// src/controllers/auth.controller.js
// Lógica de autenticación: register, login, me

import User from '../models/user.model.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { handleError } from '../utils/handleError.js';

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    const token = signToken({ id: user._id, username: user.username });

    res.status(201).json({ token, user });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({ error: `Ya existe una cuenta con ese ${field}` });
    }
    handleError(res, error);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const token = signToken({ id: user._id, username: user.username });

    // No devolver la contraseña
    user.password = undefined;

    res.json({ token, user });
  } catch (error) {
    handleError(res, error);
  }
};

export const me = async (req, res) => {
  // req.user ya está poblado por authMiddleware
  res.json({ user: req.user });
};
