// src/middleware/validate.middleware.js
// Middleware genérico de validación con Zod

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.slice(1).join('.'),
      message: issue.message,
    }));
    return res.status(400).json({ errors });
  }

  // Sobreescribir con los valores parseados (trim, lowercase, etc.)
  req.body = result.data.body ?? req.body;
  next();
};
