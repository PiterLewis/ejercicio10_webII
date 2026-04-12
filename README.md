# Ejercicio T10 — Chat en Tiempo Real con Socket.IO

Aplicación de chat en tiempo real construida con **Socket.IO**, **Express** y **MongoDB**.

## Stack

- **Node.js** + **Express** — servidor HTTP
- **Socket.IO** — comunicación en tiempo real
- **MongoDB** + **Mongoose** — base de datos
- **JWT** — autenticación
- **Zod** — validación de datos
- **Swagger** — documentación de la API REST

## Estructura

```
src/
├── app.js                    # Express + HTTP + Socket.IO (sin listen)
├── index.js                  # Punto de entrada (listen)
├── config/
│   └── db.js                 # Conexión MongoDB
├── models/
│   ├── user.model.js
│   ├── room.model.js
│   └── message.model.js
├── middleware/
│   ├── auth.middleware.js     # Verifica JWT en rutas HTTP
│   ├── validate.middleware.js # Wrapper Zod
│   └── error.middleware.js
├── routes/
│   ├── index.js
│   ├── auth.routes.js
│   └── rooms.routes.js
├── schemas/
│   ├── auth.schema.js
│   └── room.schema.js
├── socket/
│   ├── index.js              # Configuración Socket.IO
│   └── handlers/
│       ├── chat.handler.js
│       └── room.handler.js
├── utils/
│   ├── password.js
│   └── jwt.js
└── docs/
    └── swagger.js
public/
├── index.html                # Landing / Login
└── chat.html                 # Interfaz del chat
tests/
├── auth.test.js
└── rooms.test.js
```

## Instalación

```bash
npm install
cp .env.example .env
# Editar .env con tu MONGODB_URI
npm run dev
```

## Variables de entorno

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `PORT` | Puerto del servidor | `3000` |
| `MONGODB_URI` | URI de conexión MongoDB | `mongodb://localhost:27017/chat` |
| `JWT_SECRET` | Clave secreta JWT (mín. 32 chars) | `tu_secreto_largo` |
| `JWT_EXPIRES_IN` | Duración del token | `24h` |
| `CLIENT_URL` | URL del cliente (CORS) | `http://localhost:3000` |

## Endpoints REST

### Auth

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | /api/auth/register | No | Registro de usuario |
| POST | /api/auth/login | No | Inicio de sesión |
| GET | /api/auth/me | JWT | Perfil del usuario |

### Rooms

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | /api/rooms | JWT | Listar salas |
| POST | /api/rooms | JWT | Crear sala |
| GET | /api/rooms/:id/messages | JWT | Historial de mensajes |

### Docs

| Ruta | Descripción |
|------|-------------|
| GET /api-docs | Swagger UI |

## Eventos Socket.IO

### Cliente → Servidor

| Evento | Payload | Descripción |
|--------|---------|-------------|
| `room:join` | `{ roomId }` | Unirse a sala |
| `room:leave` | `{ roomId }` | Salir de sala |
| `chat:message` | `{ roomId, content }` | Enviar mensaje |
| `chat:typing` | `{ roomId }` | Indicar escribiendo |

### Servidor → Cliente

| Evento | Payload | Descripción |
|--------|---------|-------------|
| `room:joined` | `{ room, users }` | Confirmación de unión |
| `room:user-joined` | `{ user }` | Nuevo usuario en sala |
| `room:user-left` | `{ user }` | Usuario salió de sala |
| `chat:message` | `{ user, content, timestamp }` | Nuevo mensaje |
| `chat:typing` | `{ user }` | Usuario escribiendo |
| `user:online` | `{ userId }` | Usuario conectado |
| `user:offline` | `{ userId }` | Usuario desconectado |

## Autenticación WebSocket

El cliente debe enviar el JWT en el handshake:

```js
const socket = io('http://localhost:3000', {
  auth: { token: 'Bearer <jwt_token>' }
});
```

## Tests

Los tests usan Jest + Supertest y se conectan a una instancia MongoDB de test.
Asegúrate de tener `MONGODB_URI` en el entorno (o MongoDB corriendo en localhost:27017).

```bash
# Con .env configurado
npm test

# O pasando la URI directamente
MONGODB_URI=mongodb://localhost:27017/chat npm test
```

Los tests crean bases de datos separadas (`chat_test_auth`, `chat_test_rooms`) y las eliminan al terminar.
