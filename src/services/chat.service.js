/**
 * Servicio de Chat.
 */

const ChatModel = require('../models/chat.model');

const ChatService = {
  /**
   * Busca o crea una sala de chat entre dos estudiantes.
   * Inyecta un mensaje automático al crear la sala.
   */
  async findOrCreateRoom(currentUserId, sellerId, productName) {
    if (currentUserId === sellerId) {
      const error = new Error('No puedes iniciar un chat contigo mismo.');
      error.statusCode = 400;
      throw error;
    }

    // Buscar sala existente
    let room = await ChatModel.findRoom(currentUserId, sellerId);

    if (!room) {
      // Crear sala nueva
      room = await ChatModel.createRoom({
        studentAId: currentUserId,
        studentBId: sellerId,
        productId: null, // No product ID as requested by user
      });
      // Comentado para evitar que mande el mensaje automÃ¡tico
      // const autoMessage = productName
      //   ? `¡Hola! Estoy interesado en tu artículo: ${productName}`
      //   : '¡Hola! Me interesa tu publicación.';
      //
      // await ChatModel.createMessage({
      //   chatRoomId: room.id,
      //   senderId: currentUserId,
      //   message: autoMessage,
      // });
    }

    return room;
  },

  async getRooms(studentId) {
    return ChatModel.findRoomsByStudent(studentId);
  },

  async getMessages(roomId, studentId, limit, offset) {
    // Verificar que el usuario es parte de la sala
    const room = await ChatModel.findRoomById(roomId);
    if (!room) {
      const error = new Error('Sala de chat no encontrada.');
      error.statusCode = 404;
      throw error;
    }
    if (room.student_a_id !== studentId && room.student_b_id !== studentId) {
      const error = new Error('No tienes acceso a esta sala.');
      error.statusCode = 403;
      throw error;
    }

    return ChatModel.findMessages(roomId, limit, offset);
  },

  async sendMessage(roomId, senderId, message, referencedProductId = null) {
    // Verificar acceso
    const room = await ChatModel.findRoomById(roomId);
    if (!room) {
      const error = new Error('Sala de chat no encontrada.');
      error.statusCode = 404;
      throw error;
    }
    if (room.student_a_id !== senderId && room.student_b_id !== senderId) {
      const error = new Error('No tienes acceso a esta sala.');
      error.statusCode = 403;
      throw error;
    }

    if (!message || message.trim().length === 0) {
      const error = new Error('El mensaje no puede estar vacío.');
      error.statusCode = 400;
      throw error;
    }

    return ChatModel.createMessage({
      chatRoomId: roomId,
      senderId,
      message: message.trim(),
      referencedProductId,
    });
  },
};

module.exports = ChatService;
