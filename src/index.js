// src/index.js
// Punto de entrada: conecta a MongoDB y arranca el servidor HTTP

import { connectDB } from './config/db.js';
import { httpServer } from './app.js';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();

  httpServer.listen(PORT, () => {
    console.log(`Servidor arrancado en http://localhost:${PORT}`);
    console.log(`Swagger docs en http://localhost:${PORT}/api-docs`);
  });
};

startServer().catch((error) => {
  console.error('Error al iniciar el servidor:', error.message);
  process.exit(1);
});
