// src/middleware/error.middleware.js
// Manejador global de errores de Express

export const errorMiddleware = (err, req, res, next) => {
  console.error('[ErrorMiddleware]', err.message);

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({ errors });
  }

  // Clave duplicada en MongoDB
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      error: `Ya existe un registro con ese ${field}`,
    });
  }

  // Error genérico
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Error interno del servidor' });
};
