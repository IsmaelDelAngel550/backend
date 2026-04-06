/**
 * Servidor principal de la Red Social Privada Universitaria.
 * Inicializa Express, Socket.io, rutas y middlewares.
 *
 * dotenv se carga aquí, como primer paso, antes de cualquier otro módulo.
 * En Dokploy las variables ya están inyectadas por el sistema; dotenv
 * simplemente no encontrará .env y no hará nada (sin errores).
 */
require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');

const { env } = require('./config');
const { initializeDatabase } = require('./shared/providers/database.provider');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const initializeSockets = require('./sockets');

// ─── Inicialización ────────────────────────────────────────────────
const app = express();
const server = http.createServer(app);

// Socket.io con CORS
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// ─── Middlewares globales ──────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (vouchers subidos)
// Usa el mismo directorio base que storage.provider para garantizar consistencia.
const { BASE_UPLOAD_DIR } = require('./shared/providers/storage.provider');
app.use('/uploads', express.static(BASE_UPLOAD_DIR));

// ─── Rutas ─────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API funcionando correctamente.', timestamp: new Date() });
});

app.use('/api', routes);

// ─── Manejo de rutas no encontradas ────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Recurso no encontrado.' });
});

// ─── Manejo global de errores ──────────────────────────────────────
app.use(errorHandler);

// ─── Sockets ───────────────────────────────────────────────────────
initializeSockets(io);

// ─── Inicio del servidor ──────────────────────────────────────────
const start = async () => {
  try {
    // 1. Verificar conexión a la base de datos antes de aceptar tráfico
    await initializeDatabase();

    // 2. Levantar el servidor HTTP
    server.listen(env.port, () => {
      console.log(`\n========================================`);
      console.log(`  Red Social Universitaria - Backend`);
      console.log(`  Puerto: ${env.port}`);
      console.log(`  Entorno: ${env.nodeEnv}`);
      console.log(`========================================\n`);
    });
  } catch (err) {
    console.error('[Server] Error fatal al iniciar:', err.message);
    process.exit(1);
  }
};

start();

module.exports = { app, server, io };
