/**
 * Rutas de Chat.
 */

const { Router } = require('express');
const ChatController = require('../controllers/chat.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const checkPenalty = require('../middlewares/penalty.middleware');

const router = Router();

router.use(authMiddleware);

// POST /api/chat/room — buscar o crear sala de chat
router.post('/room', checkPenalty, ChatController.findOrCreateRoom);

// GET /api/chat/rooms — listar salas del usuario
router.get('/rooms', ChatController.getRooms);

// GET /api/chat/rooms/:roomId/messages — obtener mensajes
router.get('/rooms/:roomId/messages', ChatController.getMessages);

// POST /api/chat/rooms/:roomId/messages — enviar mensaje
router.post('/rooms/:roomId/messages', checkPenalty, ChatController.sendMessage);

module.exports = router;
