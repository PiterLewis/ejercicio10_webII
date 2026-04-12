// src/config/db.js
// Conexión a MongoDB con Mongoose

import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI no está definido en las variables de entorno');
  }

  await mongoose.connect(uri);
  console.log('MongoDB conectado:', mongoose.connection.host);
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
};
