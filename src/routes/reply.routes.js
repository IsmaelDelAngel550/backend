/**
 * Rutas de Respuestas (Replies).
 * Montadas bajo /api/posts/:postId/replies.
 * Todas las rutas requieren autenticación JWT.
 */

const { Router } = require('express');
const ReplyController = require('../controllers/reply.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const checkPenalty = require('../middlewares/penalty.middleware');

const router = Router({ mergeParams: true }); // mergeParams para acceder a :postId

// Todas las rutas de replies requieren autenticación
router.use(authMiddleware);

// GET    /api/posts/:postId/replies       – listar respuestas del post
router.get('/', ReplyController.getByPost);

// POST   /api/posts/:postId/replies       – crear respuesta
router.post('/', checkPenalty, ReplyController.create);

// PUT    /api/posts/:postId/replies/:id   – actualizar respuesta
router.put('/:id', ReplyController.update);

// DELETE /api/posts/:postId/replies/:id   – eliminar respuesta
router.delete('/:id', ReplyController.delete);

module.exports = router;
