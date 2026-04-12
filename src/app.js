// src/app.js
// Configuración de Express + HTTP server + Socket.IO (sin listen)

import express from 'express';
import { createServer } from 'http';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import cors from 'cors';

import { configureSocket } from './socket/index.js';
import apiRoutes from './routes/index.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { setupSwagger } from './docs/swagger.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
const httpServer = createServer(app);

// Inicializar Socket.IO
export const io = configureSocket(httpServer);

// Middlewares globales
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Archivos estáticos (interfaz de chat)
app.use(express.static(join(__dirname, '../public')));

// Documentación Swagger
setupSwagger(app);

// Rutas API
app.use('/api', apiRoutes);

// Ruta de salud
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Manejador de errores (siempre al final)
app.use(errorMiddleware);

export { app, httpServer };
