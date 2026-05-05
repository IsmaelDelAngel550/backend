const checkPenalty = require('../middlewares/penalty.middleware');
/**
 * Rutas de Publicaciones (Posts).
 * Todas las rutas requieren autenticación JWT.
 */

const { Router } = require('express');
const PostController = require('../controllers/post.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { uploadPostImage } = require('../shared/providers/storage.provider');

const router = Router();

// Todas las rutas de posts requieren autenticación
router.use(authMiddleware);

// GET  /api/posts       – listar publicaciones del feed
router.get('/', PostController.getAll);

// POST /api/posts       – crear publicación (multipart con imagen opcional)
router.post('/', checkPenalty, uploadPostImage, PostController.create);

// GET  /api/posts/:id   – obtener publicación por ID
router.get('/:id', PostController.getById);

// PUT  /api/posts/:id   – actualizar publicación
router.put('/:id', uploadPostImage, PostController.update);

// DELETE /api/posts/:id – eliminar publicación
router.delete('/:id', PostController.delete);

module.exports = router;
