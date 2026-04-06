/**
 * Configuración base de Socket.io.
 * Prepara la infraestructura para comunicación en tiempo real.
 */

const initializeSockets = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket] Cliente conectado: ${socket.id}`);

    // Evento de ejemplo: unirse a una sala
    socket.on('join_room', (room) => {
      socket.join(room);
      console.log(`[Socket] ${socket.id} se unió a la sala: ${room}`);
    });

    // Evento de ejemplo: notificación
    socket.on('notification', (data) => {
      io.to(data.room).emit('new_notification', data.message);
    });

    // Desconexión
    socket.on('disconnect', () => {
      console.log(`[Socket] Cliente desconectado: ${socket.id}`);
    });
  });
};

module.exports = initializeSockets;
