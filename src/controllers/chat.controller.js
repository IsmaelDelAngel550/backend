/**
 * Controlador de Chat.
 */

const ChatService = require('../services/chat.service');

const ChatController = {
  /** POST /api/chat/room */
  async findOrCreateRoom(req, res, next) {
    try {
      const currentUserId = req.user.id;
      const { sellerId, seller_id, productId, product_id, productName, product_title } = req.body;
      
      const finalSellerId = sellerId || seller_id;
      const finalProductName = productName || product_title;

      if (!finalSellerId) {
        return res.status(400).json({
          success: false,
          message: 'sellerId es obligatorio.',
        });
      }

      const room = await ChatService.findOrCreateRoom(
        currentUserId,
        parseInt(finalSellerId, 10),
        finalProductName || null
      );

      return res.status(200).json({
        success: true,
        message: 'Sala obtenida.',
        data: room,
      });
    } catch (error) {
      next(error);
    }
  },

  /** GET /api/chat/rooms */
  async getRooms(req, res, next) {
    try {
      const rooms = await ChatService.getRooms(req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Salas obtenidas.',
        data: rooms,
      });
    } catch (error) {
      next(error);
    }
  },

  /** GET /api/chat/rooms/:roomId/messages */
  async getMessages(req, res, next) {
    try {
      const roomId = parseInt(req.params.roomId, 10);
      const limit = parseInt(req.query.limit, 10) || 50;
      const offset = parseInt(req.query.offset, 10) || 0;

      const messages = await ChatService.getMessages(roomId, req.user.id, limit, offset);

      return res.status(200).json({
        success: true,
        message: 'Mensajes obtenidos.',
        data: messages,
      });
    } catch (error) {
      next(error);
    }
  },

  /** POST /api/chat/rooms/:roomId/messages */
  async sendMessage(req, res, next) {
    try {
      const roomId = parseInt(req.params.roomId, 10);
      const { message } = req.body;

      const newMessage = await ChatService.sendMessage(roomId, req.user.id, message);

      return res.status(201).json({
        success: true,
        message: 'Mensaje enviado.',
        data: newMessage,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = ChatController;
