/**
 * Configuración de Socket.io.
 * Incluye sala de chat para mensajería en tiempo real.
 */

const initializeSockets = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket] Cliente conectado: ${socket.id}`);

    // ─── Chat: unirse a una sala de chat ─────────────────────────
    socket.on('join_chat', (roomId) => {
      const room = `chat_${roomId}`;
      socket.join(room);
      console.log(`[Socket] ${socket.id} se unió al chat: ${room}`);
    });

    // ─── Chat: enviar mensaje ────────────────────────────────────
    socket.on('send_message', (data) => {
      const { roomId, message } = data;
      const room = `chat_${roomId}`;
      // Emitir a todos los demás en la sala
      socket.to(room).emit('new_message', message);
    });

    // ─── Chat: dejar sala ────────────────────────────────────────
    socket.on('leave_chat', (roomId) => {
      const room = `chat_${roomId}`;
      socket.leave(room);
      console.log(`[Socket] ${socket.id} dejó el chat: ${room}`);
    });

    // ─── Bus: sala de ubicaciones de bus ──────────────────────────
    socket.on('join_bus', () => {
      socket.join('bus_locations');
      console.log(`[Socket] ${socket.id} escuchando bus_locations`);
    });

    socket.on('bus_update', (data) => {
      io.to('bus_locations').emit('bus_location_changed', data);
    });

    // ─── Desconexión ─────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`[Socket] Cliente desconectado: ${socket.id}`);
    });
  });
};

module.exports = initializeSockets;
