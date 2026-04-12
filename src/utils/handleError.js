// src/utils/handleError.js
// Utilidad para responder con errores de forma consistente

export const handleError = (res, error, statusCode = 500) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error('[Error]', message);
  res.status(statusCode).json({ error: message });
};
